import { Inject, Injectable } from '@nestjs/common';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';

@Injectable()
export class GetDataAccessRequestHandler {
  constructor(
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
  ) {}

  async execute(id: string): Promise<DataAccessRequest> {
    const request = await this.cases.find(id);
    if (request === undefined) {
      throw new PrivacyWorkflowError('NotFound');
    }

    return request;
  }
}
