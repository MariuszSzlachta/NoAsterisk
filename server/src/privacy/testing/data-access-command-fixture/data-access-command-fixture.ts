import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { DataAccessPackageProtector } from '@privacy/infrastructure/adapters/data-access-package-protector';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';
import type { DataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture/types';

export const createDataAccessCommandFixture = (): DataAccessCommandFixture => {
  const repository: DataAccessCommandFixture['repository'] = {
    create: jest.fn(),
    find: jest.fn(),
    findPackage: jest.fn(),
    findReceipt: jest.fn(),
    findGenerationReceipt: jest.fn(),
    findRetainedCollection: jest.fn(),
    save: jest.fn(),
    purgeExpired: jest.fn(),
  };
  const pending = openRequestFixture().beginVerification().verify({
    kind: 'Verified',
    method: 'OperatorVerified',
    evidenceRef: 'verification',
    recipientRef: 'recipient',
  });
  repository.find.mockResolvedValue(pending);
  repository.save.mockResolvedValue(true);
  return {
    repository,
    pending,
    getRequest: new GetDataAccessRequestHandler(repository),
    protector: new DataAccessPackageProtector(
      Buffer.alloc(32, 7).toString('base64url'),
    ),
  };
};
