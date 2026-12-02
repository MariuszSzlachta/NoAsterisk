import { Inject, Injectable } from '@nestjs/common';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { RetainVerifiedSubjectHandler } from '@privacy/application/queries/retain-verified-subject';
import { applyDataAccessUpdate } from '@privacy/application/policies/apply-data-access-update';
import type { PackageEffect } from '@privacy/domain/ports/data-access-request-repository/types';
import type {
  DataAccessUpdate,
  UpdateContext,
} from '@privacy/application/commands/update-data-access-request/types';

@Injectable()
export class UpdateDataAccessRequestHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    private readonly retainSubject: RetainVerifiedSubjectHandler,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
  ) {}

  async execute(
    actorRef: string,
    id: string,
    expectedVersion: number,
    update: DataAccessUpdate,
  ): Promise<DataAccessRequest> {
    const current = await this.getRequest.execute(id);
    if (current.record.version !== expectedVersion) {
      throw new PrivacyWorkflowError('Conflict');
    }
    const at = new Date().toISOString();
    const next = applyDataAccessUpdate(current, update, actorRef, at);
    await this.persistUpdate(next, update, { actorRef, at, expectedVersion });
    return next;
  }

  private async persistUpdate(
    request: DataAccessRequest,
    update: DataAccessUpdate,
    context: UpdateContext,
  ): Promise<void> {
    const { actorRef, at, expectedVersion } = context;
    const retainedCollection = await this.retainAffectedCollection(
      request,
      update,
    );
    const saved = await this.cases.save({
      retainedCollection,
      request,
      audit: { actorRef, action: update.action, at },
      expectedVersion,
      packageEffect: this.resolvePackageEffect(update),
    });
    if (!saved) {
      throw new PrivacyWorkflowError('Conflict');
    }
  }

  private async retainAffectedCollection(
    request: DataAccessRequest,
    update: DataAccessUpdate,
  ): Promise<string | null | undefined> {
    const shouldRetain =
      update.action === 'Verify' || update.action === 'ChangeScope';
    return shouldRetain ? this.retainSubject.execute(request) : undefined;
  }

  private resolvePackageEffect(update: DataAccessUpdate): PackageEffect {
    if (update.action === 'Approve') {
      return { kind: 'Require', revision: update.revision };
    }
    const shouldRemove =
      update.action === 'AssessSource' ||
      update.action === 'ChangeScope' ||
      update.action === 'Close';
    return { kind: shouldRemove ? 'Remove' : 'Keep' };
  }
}
