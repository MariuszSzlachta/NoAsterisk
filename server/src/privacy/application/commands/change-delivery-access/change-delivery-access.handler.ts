import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import type {
  ChangeDeliveryAccess,
  DeliveryCredentials,
  DeliveryContext,
} from '@privacy/application/commands/change-delivery-access/types';
import { createDeliveryCredentials } from '@privacy/application/policies/create-delivery-credentials';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';

@Injectable()
export class ChangeDeliveryAccessHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  async execute(
    actorRef: string,
    id: string,
    expectedVersion: number,
    change: ChangeDeliveryAccess,
  ): Promise<DeliveryCredentials | undefined> {
    const context = await this.loadDeliveryContext(
      actorRef,
      id,
      expectedVersion,
    );
    if (change.kind === 'Revoke') {
      await this.revokeAccess(context);
      return undefined;
    }
    return this.grantAccess(context, change.idempotencyKey);
  }

  private async loadDeliveryContext(
    actorRef: string,
    id: string,
    expectedVersion: number,
  ): Promise<DeliveryContext> {
    const request = await this.getRequest.execute(id);
    const { approval, verification } = request.record;
    if (approval === undefined || verification === undefined) {
      throw new PrivacyWorkflowError('Conflict');
    }
    return {
      actorRef,
      id,
      request,
      expectedVersion,
      revision: approval.package.revision,
      recipientRef: verification.recipientRef,
    };
  }

  private async revokeAccess(context: DeliveryContext): Promise<void> {
    const { request, revision, actorRef, expectedVersion } = context;
    this.assertExpectedVersion(context);
    const saved = await this.cases.save({
      request: request.changeDeliveryAccess(revision, true),
      expectedVersion,
      audit: {
        actorRef,
        at: new Date().toISOString(),
        action: 'RevokeDelivery',
      },
      packageEffect: { kind: 'Revoke' },
    });
    if (!saved) {
      throw new PrivacyWorkflowError('Conflict');
    }
  }

  private async grantAccess(
    context: DeliveryContext,
    idempotencyKey: string,
  ): Promise<DeliveryCredentials> {
    const { id, revision, recipientRef } = context;
    const credentials = createDeliveryCredentials(
      this.protector,
      id,
      revision,
      idempotencyKey,
    );
    const digest = digestDeliveryCredentials(
      this.protector,
      id,
      revision,
      recipientRef,
      credentials,
    );
    if (await this.hasActiveGrantReceipt(context, idempotencyKey, digest)) {
      return credentials;
    }
    this.assertExpectedVersion(context);
    const saved = await this.persistGrant(context, idempotencyKey, digest);
    if (!saved) {
      throw new PrivacyWorkflowError('Conflict');
    }
    return credentials;
  }

  private async hasActiveGrantReceipt(
    context: DeliveryContext,
    key: string,
    digest: string,
  ): Promise<boolean> {
    const receipt = await this.cases.findReceipt(context.id, key);
    if (receipt === undefined) {
      return false;
    }
    const { state } = context.request.record;
    const draft = await this.cases.findPackage(context.id);
    const isDeliveryState = state === 'Approved' || state === 'Delivered';
    const matchesReceipt =
      receipt.action === 'GrantDelivery' &&
      receipt.actorRef === context.actorRef &&
      receipt.fingerprint === digest;
    const hasMatchingGrant = draft?.grantDigest === digest;
    if (!matchesReceipt || !isDeliveryState || !hasMatchingGrant) {
      throw new PrivacyWorkflowError('Conflict');
    }
    return true;
  }

  private assertExpectedVersion(context: DeliveryContext): void {
    if (context.request.record.version !== context.expectedVersion) {
      throw new PrivacyWorkflowError('Conflict');
    }
  }

  private persistGrant(
    context: DeliveryContext,
    idempotencyKey: string,
    digest: string,
  ): Promise<boolean> {
    const { request, revision, actorRef, expectedVersion } = context;
    return this.cases.save({
      request: request.changeDeliveryAccess(revision, false),
      expectedVersion,
      audit: {
        actorRef,
        at: new Date().toISOString(),
        action: 'GrantDelivery',
        idempotencyKey,
        fingerprint: digest,
        packageRevision: revision,
      },
      packageEffect: { kind: 'Grant', revision, digest },
    });
  }
}
