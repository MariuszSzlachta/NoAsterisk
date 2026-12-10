import { Inject, Injectable } from '@nestjs/common';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import {
  SUBJECT_DATA_REPOSITORY,
  type SubjectDataRepositoryPort,
} from '@privacy/domain/ports/subject-data-repository';
import type { SubjectDataSection } from '@privacy/domain/ports/subject-data-repository/types';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { mergeSubjectData } from '@privacy/application/policies/merge-subject-data';
import { isBackendDataSource } from '@privacy/application/policies/is-backend-data-source';

@Injectable()
export class ReadVerifiedSubjectHandler {
  constructor(
    private readonly history: ReadRetainedSubjectHandler,
    @Inject(SUBJECT_DATA_REPOSITORY)
    private readonly source: SubjectDataRepositoryPort,
  ) {}

  async execute(
    request: DataAccessRequest,
  ): Promise<readonly SubjectDataSection[]> {
    const { id, verification, scope, receivedAt } = request.record;
    if (verification?.kind !== 'Verified') {
      throw new PrivacyWorkflowError('Conflict');
    }

    const sources = scope.filter(isBackendDataSource);
    if (sources.length === 0) {
      return [];
    }

    const fresh = await this.source.read({
      accountId: verification.accountId,
      scope: sources,
      receivedAt,
    });
    return mergeSubjectData(fresh, await this.history.execute(id));
  }
}
