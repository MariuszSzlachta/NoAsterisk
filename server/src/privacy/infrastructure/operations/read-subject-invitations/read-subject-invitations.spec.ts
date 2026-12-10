import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { readSubjectInvitations } from '@privacy/infrastructure/operations/read-subject-invitations';

describe('readSubjectInvitations', () => {
  it('reads the subject invitation projection without selecting invitation codes', async (): Promise<void> => {
    const { database, query } = createPostgresQueryFixture();

    await expect(
      readSubjectInvitations(database, {
        userId: '00000000-0000-4000-8000-000000000001',
        workspaceId: '00000000-0000-4000-8000-000000000002',
        cutoff: new Date('2026-01-01T00:00:00.000Z'),
      }),
    ).resolves.toEqual([]);

    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]?.[0].text).not.toContain('"code"');
    expect(query.mock.calls[0]?.[1]).toContain(
      '00000000-0000-4000-8000-000000000001',
    );
  });
});
