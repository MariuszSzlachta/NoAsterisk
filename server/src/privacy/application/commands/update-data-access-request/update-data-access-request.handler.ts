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
import type { DataAccessUpdate } from '@privacy/application/commands/update-data-access-request/types';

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
    const shouldRetain =
      update.action === 'Verify' || update.action === 'ChangeScope';
    const retainedCollection = shouldRetain
      ? await this.retainSubject.execute(next)
      : undefined;
    const packageEffect: PackageEffect =
      update.action === 'Approve'
        ? { kind: 'Require', revision: update.revision }
        : {
            kind:
              update.action === 'AssessSource' ||
              update.action === 'ChangeScope' ||
              update.action === 'Close'
                ? 'Remove'
                : 'Keep',
          };
    const saved = await this.cases.save({
      retainedCollection,
      request: next,
      audit: { actorRef, action: update.action, at },
      expectedVersion,
      packageEffect,
    });
    if (!saved) {
      throw new PrivacyWorkflowError('Conflict');
    }

    return next;
  }
}
