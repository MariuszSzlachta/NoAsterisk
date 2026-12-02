import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { RetainVerifiedSubjectHandler } from '@privacy/application/queries/retain-verified-subject';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('ReadVerifiedSubjectHandler', () => {
  it('refuses to query or preserve data for an unverified case', async () => {
    const { repository, protector } = createDataAccessCommandFixture();
    const source = { read: jest.fn() };
    const read = new ReadVerifiedSubjectHandler(
      new ReadRetainedSubjectHandler(repository, protector),
      source,
    );
    const request = openRequestFixture();
    await expect(read.execute(request)).rejects.toMatchObject({
      code: 'Conflict',
    });
    await expect(
      new RetainVerifiedSubjectHandler(read, protector).execute(request),
    ).resolves.toBeNull();
    expect(source.read).not.toHaveBeenCalled();
  });

  it('reads only the requested backend sections and keeps the approved scope after account data disappears', async () => {
    const { pending, repository, protector } = createDataAccessCommandFixture();
    const source = { read: jest.fn() };
    const read = new ReadVerifiedSubjectHandler(
      new ReadRetainedSubjectHandler(repository, protector),
      source,
    );
    const initial = pending.changeScope(['Account', 'Passkeys', 'Logs']);
    const values = [{ email: 'person@example.test' }];
    source.read.mockResolvedValueOnce([
      { source: 'Account', outcome: 'Found', values },
      {
        source: 'Passkeys',
        outcome: 'Found',
        values: [{ credentialId: 'passkey' }],
      },
    ]);
    const retained = await new RetainVerifiedSubjectHandler(
      read,
      protector,
    ).execute(initial);
    repository.findRetainedCollection.mockResolvedValue(retained ?? undefined);
    const scoped = initial.changeScope(['Account', 'Logs']);
    source.read.mockResolvedValueOnce([
      { source: 'Account', outcome: 'NoMatch', values: [] },
    ]);
    await expect(read.execute(scoped)).resolves.toEqual([
      { source: 'Account', outcome: 'Found', values },
    ]);
    expect(source.read).toHaveBeenLastCalledWith({
      scope: ['Account'],
      receivedAt: initial.record.receivedAt,
      accountId: undefined,
    });
    expect(retained).not.toContain('person@example.test');
  });
});
