import { Inject, Injectable } from '@nestjs/common';
import { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { RequestIntake } from '@privacy/domain/aggregates/data-access-request/types';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';

@Injectable()
export class OpenDataAccessRequestHandler {
  constructor(
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
  ) {}

  async execute(
    actorRef: string,
    intake: RequestIntake,
  ): Promise<DataAccessRequest> {
    const at = new Date().toISOString();
    const request = DataAccessRequest.open(intake, at);
    await this.cases.create(request, { action: 'Opened', actorRef, at });
    return request;
  }
}
