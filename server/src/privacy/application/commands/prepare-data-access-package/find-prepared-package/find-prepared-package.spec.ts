import { findPreparedPackage } from '@privacy/application/commands/prepare-data-access-package/find-prepared-package';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';
import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';

describe('findPreparedPackage', () => {
  const command: PrepareDataAccessPackageCommand = {
    id: 'request-1',
    actorRef: 'operator-1',
    expectedVersion: 3,
    idempotencyKey: 'key-1',
    decision: { kind: 'Refused', reason: 'NoData' },
    disclosure: {
      confirmation: 'Undetermined',
      purposes: [],
      categories: [],
      recipients: [],
      retention: [],
      rights: '',
      complaintAndRemedy: '',
      origins: [],
      automatedDecisions: '',
      transferSafeguards: '',
    },
    extracts: [],
  };

  it('returns the prepared revision and digest for a matching keyed receipt', async () => {
    const cases: Pick<
      DataAccessRequestRepositoryPort,
      'findReceipt' | 'findGenerationReceipt'
    > = {
      findReceipt: jest.fn().mockResolvedValue({
        packageRevision: 4,
        packageDigest: 'digest',
        fingerprint: 'fingerprint',
      }),
      findGenerationReceipt: jest.fn(),
    };
    const protector: Pick<DataAccessPackageProtectorPort, 'fingerprint'> = {
      fingerprint: jest.fn().mockReturnValue('fingerprint'),
    };

    await expect(
      findPreparedPackage(cases, protector, command, 'fingerprint'),
    ).resolves.toEqual({ revision: 4, digest: 'digest' });
    expect(cases.findGenerationReceipt).not.toHaveBeenCalled();
  });

  it('returns undefined when neither receipt exists', async () => {
    const cases: Pick<
      DataAccessRequestRepositoryPort,
      'findReceipt' | 'findGenerationReceipt'
    > = {
      findReceipt: jest.fn().mockResolvedValue(undefined),
      findGenerationReceipt: jest.fn().mockResolvedValue(undefined),
    };
    const protector: Pick<DataAccessPackageProtectorPort, 'fingerprint'> = {
      fingerprint: jest.fn(),
    };

    await expect(
      findPreparedPackage(cases, protector, command, 'fingerprint'),
    ).resolves.toBeUndefined();
  });
});
