import { prepareDataAccessPackage } from '@privacy/application/commands/prepare-data-access-package/prepare-data-access-package';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('prepareDataAccessPackage', () => {
  it('returns a matching prepared receipt before reading the request or subject data', async () => {
    const fixture = createDataAccessCommandFixture();
    const { pending, repository, protector, getRequest } = fixture;
    const command: PrepareDataAccessPackageCommand = {
      id: pending.record.id,
      actorRef: 'operator',
      expectedVersion: pending.record.version,
      idempotencyKey: 'key',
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
    const fingerprint = protector.fingerprint(
      JSON.stringify({
        expectedVersion: command.expectedVersion,
        actorRef: command.actorRef,
        decision: command.decision,
        disclosure: command.disclosure,
        extracts: command.extracts,
      }),
    );
    repository.findReceipt.mockResolvedValue({
      packageRevision: 4,
      packageDigest: 'digest',
      fingerprint,
      generationVersion: command.expectedVersion,
      at: '2026-03-01T10:00:00.000Z',
      action: 'PreparePackage',
    });
    const findRequest = jest.spyOn(getRequest, 'execute');
    const readSubject = { execute: jest.fn() };

    await expect(
      prepareDataAccessPackage({
        command,
        getRequest,
        readSubject,
        cases: repository,
        protector,
      }),
    ).resolves.toEqual({ revision: 4, digest: 'digest' });
    expect(findRequest).not.toHaveBeenCalled();
    expect(readSubject.execute).not.toHaveBeenCalled();
  });
});
