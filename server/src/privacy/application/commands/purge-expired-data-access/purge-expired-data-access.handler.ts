import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';

@Injectable()
export class PurgeExpiredDataAccessHandler {
  constructor(
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
  ) {}

  async execute(): Promise<void> {
    await this.cases.purgeExpired();
  }
}
