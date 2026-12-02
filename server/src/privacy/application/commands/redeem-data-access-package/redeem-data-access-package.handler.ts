import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import type { PackageRevision } from '@privacy/domain/aggregates/data-access-request/types';
import type { ApprovedAccess } from '@privacy/application/commands/redeem-data-access-package/types';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';
import { compareGrantDigests } from '@privacy/application/policies/compare-grant-digests';
import type { DeliveryCredentials } from '@privacy/application/commands/change-delivery-access/types';

@Injectable()
export class RedeemDataAccessPackageHandler {
  constructor(
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  async execute(id: string, credentials: DeliveryCredentials): Promise<string> {
    const access = await this.loadApprovedAccess(id);
    const { approval, recipientRef } = access;
    const { revision } = approval.package;
    const digest = digestDeliveryCredentials(
      this.protector,
      id,
      revision,
      recipientRef,
      credentials,
    );
    const body = await this.readApprovedPackage(id, approval.package, digest);
    await this.recordDelivery(access, digest);
    return body;
  }

  private async loadApprovedAccess(id: string): Promise<ApprovedAccess> {
    const request = await this.cases.find(id);
    if (request === undefined) {
      throw new PrivacyWorkflowError('Denied');
    }
    const { state, approval, verification } = request.record;
    const canRetrieve = state === 'Approved' || state === 'Delivered';
    if (!canRetrieve || approval === undefined || verification === undefined) {
      throw new PrivacyWorkflowError('Denied');
    }
    return { request, approval, recipientRef: verification.recipientRef };
  }

  private async readApprovedPackage(
    id: string,
    approved: PackageRevision,
    digest: string,
  ): Promise<string> {
    const stored = await this.cases.findPackage(id);
    if (stored?.revision !== approved.revision) {
      throw new PrivacyWorkflowError('Denied');
    }
    if (!compareGrantDigests(stored.grantDigest, digest)) {
      throw new PrivacyWorkflowError('Denied');
    }
    const body = this.protector.open(
      stored.encryptedPackage,
      packageEncryptionContext(id, approved.revision),
    );
    const hasApprovedDigest =
      createHash('sha256').update(body).digest('hex') === approved.digest;
    if (!hasApprovedDigest) {
      throw new PrivacyWorkflowError('Denied');
    }
    return body;
  }

  private async recordDelivery(
    access: ApprovedAccess,
    digest: string,
  ): Promise<void> {
    const { request, approval, recipientRef } = access;
    const { id, state, version } = request.record;
    if (state === 'Delivered') {
      return;
    }
    const { revision } = approval.package;
    const at = new Date().toISOString();
    const saved = await this.cases.save({
      request: request.deliver({
        revision,
        recipientRef,
        at,
        evidenceRef: randomUUID(),
      }),
      expectedVersion: version,
      audit: { at, action: 'RecipientDownload', packageRevision: revision },
      packageEffect: { kind: 'CheckGrant', revision, digest },
    });
    if (saved) {
      return;
    }
    await this.assertDeliveryWasRecorded(id, revision, digest);
  }

  private async assertDeliveryWasRecorded(
    id: string,
    revision: number,
    digest: string,
  ): Promise<void> {
    const updated = await this.cases.find(id);
    const retryPackage = await this.cases.findPackage(id);
    const wasDelivered = updated?.record.delivery?.revision === revision;
    const hasSameGrant = compareGrantDigests(retryPackage?.grantDigest, digest);
    if (!wasDelivered || !hasSameGrant) {
      throw new PrivacyWorkflowError('Denied');
    }
  }
}
