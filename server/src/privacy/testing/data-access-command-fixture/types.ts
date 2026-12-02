import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import type { DataAccessPackageProtector } from '@privacy/infrastructure/adapters/data-access-package-protector';

export interface DataAccessCommandFixture {
  readonly repository: jest.Mocked<DataAccessRequestRepositoryPort>;
  readonly getRequest: GetDataAccessRequestHandler;
  readonly protector: DataAccessPackageProtector;
  readonly pending: DataAccessRequest;
}
