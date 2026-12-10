import { PrepareDataAccessPackageHandler } from '@privacy/application/commands/prepare-data-access-package';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import type { PackageGenerationLockPort } from '@privacy/domain/ports/package-generation-lock';
import { privacyPackagePolicy } from '@privacy/application/constants/privacy-package-policy';

describe('PrepareDataAccessPackageHandler', () => {
  const setup = (
    generation: PackageGenerationLockPort = {
      run: (_id, _version, generate) => generate(),
      isActive: async () => false,
    },
  ): ReturnType<typeof createDataAccessCommandFixture> & {
    readonly handler: PrepareDataAccessPackageHandler;
    readonly command: PrepareDataAccessPackageCommand;
    readonly source: { readonly read: jest.Mock };
  } => {
    const fixture = createDataAccessCommandFixture();
    const { pending, repository, protector, getRequest } = fixture;
    const source = { read: jest.fn() };
    const handler = new PrepareDataAccessPackageHandler(
      getRequest,
      new ReadVerifiedSubjectHandler(
        new ReadRetainedSubjectHandler(repository, protector),
        source,
      ),
      repository,
      protector,
      generation,
    );
    const request = pending.changeScope(['Account']);
    repository.find.mockResolvedValue(request);
    source.read.mockResolvedValue([
      {
        source: 'Account',
        outcome: 'Found',
        values: [{ email: 'subject@example.test' }],
      },
    ]);
    const command: PrepareDataAccessPackageCommand = {
      id: request.record.id,
      actorRef: 'operator',
      expectedVersion: request.record.version,
      idempotencyKey: 'key',
      decision: { kind: 'Full' },
      extracts: [],
      disclosure: {
        confirmation: 'ProcessesData',
        purposes: [],
        categories: [],
        recipients: [],
        retention: [],
        rights: 'Access and correction',
        complaintAndRemedy: 'Supervisory authority',
        origins: [],
        automatedDecisions: 'None',
        transferSafeguards: 'None',
      },
    };
    return { ...fixture, handler, command, source };
  };

  it('encrypts the scoped copy and saves evidence and review revision together', async () => {
    const { handler, command, repository, protector } = setup();
    const result = await handler.execute(command);
    if (!('revision' in result)) {
      throw new Error('Expected a completed package');
    }

    const write = repository.save.mock.calls[0]?.[0];
    expect(write?.request.record).toMatchObject({
      state: 'Review',
      draft: result,
    });
    expect(write?.audit).toMatchObject({
      packageDigest: result.digest,
      idempotencyKey: 'key',
    });
    const effect = write?.packageEffect;
    if (effect?.kind !== 'Replace') {
      throw new Error('Expected a package replacement');
    }

    const body = protector.open(
      effect.package.encryptedPackage,
      packageEncryptionContext(command.id, result.revision),
    );
    expect(body).toContain('subject@example.test');
    expect(body).not.toContain('backend-collection');
  });

  it('returns an accepted receipt without collecting or writing again', async () => {
    const { handler, command, repository, protector, source } = setup();
    repository.findReceipt.mockResolvedValue({
      action: 'PreparePackage',
      at: '2026-02-02T00:00:00.000Z',
      fingerprint: protector.fingerprint(JSON.stringify(command)),
      packageRevision: 7,
      packageDigest: 'digest',
    });
    await expect(handler.execute(command)).resolves.toEqual({
      revision: 7,
      digest: 'digest',
    });
    expect(source.read).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('recovers the matching receipt after a concurrent write', async () => {
    const { handler, command, repository, protector } = setup();
    repository.save.mockResolvedValue(false);
    repository.findReceipt
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({
        action: 'PreparePackage',
        at: '2026-02-02T00:00:00.000Z',
        fingerprint: protector.fingerprint(JSON.stringify(command)),
        packageRevision: 8,
      });
    await expect(handler.execute(command)).resolves.toMatchObject({
      revision: 8,
    });
  });

  it('rejects reused keys, stale versions and a write without a receipt', async () => {
    const { handler, command, repository } = setup();
    repository.findReceipt.mockResolvedValueOnce({
      action: 'PreparePackage',
      at: '2026-02-02T00:00:00.000Z',
      fingerprint: 'different',
    });
    await expect(handler.execute(command)).rejects.toMatchObject({
      code: 'Conflict',
    });
    await expect(
      handler.execute({ ...command, expectedVersion: 1 }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    repository.save.mockResolvedValue(false);
    await expect(handler.execute(command)).rejects.toMatchObject({
      code: 'Conflict',
    });
  });

  it('rejects oversized copies and can prepare a refusal without reading the data', async () => {
    const { handler, command, source } = setup();
    source.read.mockResolvedValue([
      {
        source: 'Account',
        outcome: 'Found',
        values: [{ text: 'a'.repeat(privacyPackagePolicy.maxPackageBytes) }],
      },
    ]);
    await expect(handler.execute(command)).rejects.toMatchObject({
      code: 'Conflict',
    });
    await expect(
      handler.execute({
        ...command,
        decision: { kind: 'Refused', reason: 'Reason' },
      }),
    ).resolves.toHaveProperty('digest');
    expect(source.read).toHaveBeenCalledTimes(1);
  });
  it('requires a reviewed extract for each external source with a match', async () => {
    const { handler, command, repository, pending, protector } = setup();
    const request = pending.assess({
      source: 'Mail',
      outcome: 'Found',
      checkedAt: '2026-02-02T10:00:00.000Z',
      searchedFrom: '2025-01-01T10:00:00.000Z',
      searchedThrough: pending.record.receivedAt,
      evidenceRef: 'internal-mail-record',
    });
    repository.find.mockResolvedValue(request);
    const input = { ...command, expectedVersion: request.record.version };
    const mailExtract = {
      source: 'Mail',
      text: 'Reviewed correspondence',
    } satisfies PrepareDataAccessPackageCommand['extracts'][number];
    await expect(handler.execute(input)).rejects.toMatchObject({
      code: 'Conflict',
    });
    await expect(
      handler.execute({
        ...input,
        extracts: [{ ...mailExtract, source: 'Logs' }],
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    await expect(
      handler.execute({
        ...input,
        extracts: [mailExtract],
        disclosure: { ...input.disclosure, confirmation: 'DoesNotProcessData' },
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    await expect(
      handler.execute({
        ...input,
        extracts: [mailExtract],
        decision: { kind: 'Refused', reason: 'Reason' },
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    const result = await handler.execute({ ...input, extracts: [mailExtract] });
    if (!('revision' in result)) {
      throw new Error('Expected a completed package');
    }

    const effect = repository.save.mock.lastCall?.[0].packageEffect;
    if (effect?.kind !== 'Replace') {
      throw new Error('Expected to replace the package');
    }

    const body = protector.open(
      effect.package.encryptedPackage,
      packageEncryptionContext(command.id, result.revision),
    );
    expect(body).toContain('Reviewed correspondence');
    expect(body).not.toContain('internal-mail-record');
  });

  it('supports a negative confirmation when every source was checked with no match', async () => {
    const { handler, command, source } = setup();
    source.read.mockResolvedValue([
      { source: 'Account', outcome: 'NoMatch', values: [] },
    ]);
    await expect(
      handler.execute({
        ...command,
        disclosure: {
          ...command.disclosure,
          confirmation: 'DoesNotProcessData',
        },
      }),
    ).resolves.toHaveProperty('revision');
  });
  it('returns ongoing status without collecting or writing when another worker owns the version', async () => {
    const { handler, command, repository, source } = setup({
      run: async () => undefined,
      isActive: async () => true,
    });
    await expect(handler.execute(command)).resolves.toEqual({
      status: 'Preparing',
      version: command.expectedVersion,
    });
    expect(repository.save).not.toHaveBeenCalled();
    expect(source.read).not.toHaveBeenCalled();
  });

  it('replays the same completed generation after a new idempotency key and rejects changed inputs on that version', async () => {
    const { handler, command, repository, source } = setup();
    const result = await handler.execute(command);
    const audit = repository.save.mock.lastCall?.[0].audit;
    expect(audit?.generationVersion).toBe(command.expectedVersion);
    repository.findGenerationReceipt.mockResolvedValue(audit);
    await expect(
      handler.execute({ ...command, idempotencyKey: 'second-key' }),
    ).resolves.toEqual(result);
    await expect(
      handler.execute({
        ...command,
        idempotencyKey: 'third-key',
        decision: { kind: 'Refused', reason: 'Reason' },
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    expect(source.read).toHaveBeenCalledTimes(1);
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it('can retry a failed collection with the same version and key', async () => {
    const { handler, command, source, repository } = setup();
    source.read.mockRejectedValueOnce(new Error('Synthetic transient failure'));
    await expect(handler.execute(command)).rejects.toThrow(
      'Synthetic transient failure',
    );
    expect(repository.save).not.toHaveBeenCalled();
    await expect(handler.execute(command)).resolves.toHaveProperty('revision');
    expect(repository.save).toHaveBeenCalledTimes(1);
  });
});
