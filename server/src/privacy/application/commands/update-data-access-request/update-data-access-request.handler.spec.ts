import { UpdateDataAccessRequestHandler } from '@privacy/application/commands/update-data-access-request';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { RetainVerifiedSubjectHandler } from '@privacy/application/queries/retain-verified-subject';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('UpdateDataAccessRequestHandler', () => {
  it('rejects stale versions and a concurrent edit', async () => {
    const { pending, repository, protector, getRequest } =
      createDataAccessCommandFixture();
    const read = new ReadVerifiedSubjectHandler(
      new ReadRetainedSubjectHandler(repository, protector),
      { read: jest.fn() },
    );
    const handler = new UpdateDataAccessRequestHandler(
      getRequest,
      new RetainVerifiedSubjectHandler(read, protector),
      repository,
    );
    const { id, version } = pending.record;
    await expect(
      handler.execute('operator', id, version - 1, {
        action: 'ChangeScope',
        scope: ['Mail'],
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    expect(repository.save).not.toHaveBeenCalled();
    repository.save.mockResolvedValue(false);
    await expect(
      handler.execute('operator', id, version, {
        action: 'ChangeScope',
        scope: ['Mail'],
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    expect(repository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        retainedCollection: null,
        packageEffect: { kind: 'Remove' },
      }),
    );
  });

  it('keeps the existing package when beginning verification and stores a protected collection on verification', async () => {
    const { repository, protector, getRequest } =
      createDataAccessCommandFixture();
    const source = {
      read: jest.fn().mockResolvedValue([
        {
          source: 'Account',
          outcome: 'Found',
          values: [{ name: 'Fictional subject' }],
        },
      ]),
    };
    const read = new ReadVerifiedSubjectHandler(
      new ReadRetainedSubjectHandler(repository, protector),
      source,
    );
    const handler = new UpdateDataAccessRequestHandler(
      getRequest,
      new RetainVerifiedSubjectHandler(read, protector),
      repository,
    );
    const initial = openRequestFixture();
    repository.find.mockResolvedValue(initial);
    const verification = await handler.execute(
      'operator',
      initial.record.id,
      initial.record.version,
      { action: 'BeginVerification' },
    );
    expect(repository.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ packageEffect: { kind: 'Keep' } }),
    );
    repository.find.mockResolvedValue(verification);
    const collected = await handler.execute(
      'operator',
      initial.record.id,
      verification.record.version,
      {
        action: 'Verify',
        verification: {
          kind: 'Verified',
          method: 'OperatorVerified',
          evidenceRef: 'evidence',
          recipientRef: 'recipient',
        },
      },
    );
    repository.find.mockResolvedValue(collected);
    await handler.execute(
      'operator',
      initial.record.id,
      collected.record.version,
      { action: 'ChangeScope', scope: ['Account'] },
    );
    const retained = repository.save.mock.lastCall?.[0].retainedCollection;
    expect(typeof retained).toBe('string');
    expect(retained).not.toContain('Fictional subject');
  });
  it('records an extension and source assessment, binds approval and closes a delivered case', async () => {
    const { pending, repository, protector, getRequest } =
      createDataAccessCommandFixture();
    const read = new ReadVerifiedSubjectHandler(
      new ReadRetainedSubjectHandler(repository, protector),
      { read: jest.fn() },
    );
    const handler = new UpdateDataAccessRequestHandler(
      getRequest,
      new RetainVerifiedSubjectHandler(read, protector),
      repository,
    );
    const { id, version, receivedAt } = pending.record;
    const extended = await handler.execute('operator', id, version, {
      action: 'Extend',
      extension: {
        months: 1,
        reason: 'Archived records',
        notifiedAt: '2026-02-05T00:00:00.000Z',
        evidenceRef: 'notice',
      },
    });
    expect(extended.deadline).toBe('2026-03-31');
    repository.find.mockResolvedValue(extended);
    const assessed = await handler.execute(
      'operator',
      id,
      extended.record.version,
      {
        action: 'AssessSource',
        assessment: {
          source: 'Mail',
          outcome: 'NoMatch',
          checkedAt: '2026-02-05T00:00:00.000Z',
          searchedFrom: receivedAt,
          searchedThrough: receivedAt,
          evidenceRef: 'mail-check',
        },
      },
    );
    expect(assessed.record.assessments).toHaveLength(1);
    const revision = assessed.record.version + 1;
    const digest = 'a'.repeat(64);
    const reviewed = assessed.review({
      revision,
      digest,
      decision: { kind: 'Full' },
    });
    repository.find.mockResolvedValue(reviewed);
    const approved = await handler.execute(
      'operator',
      id,
      reviewed.record.version,
      { action: 'Approve', revision, digest },
    );
    expect(repository.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ packageEffect: { kind: 'Require', revision } }),
    );
    const delivered = approved.deliver({
      revision,
      recipientRef: 'recipient',
      at: new Date().toISOString(),
      evidenceRef: 'delivery',
    });
    repository.find.mockResolvedValue(delivered);
    await expect(
      handler.execute('operator', id, delivered.record.version, {
        action: 'Close',
      }),
    ).resolves.toMatchObject({ record: { state: 'Closed' } });
    expect(repository.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ packageEffect: { kind: 'Remove' } }),
    );
  });
});
