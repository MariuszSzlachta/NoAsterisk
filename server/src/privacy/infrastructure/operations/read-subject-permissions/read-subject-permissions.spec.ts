import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { readSubjectPermissions } from '@privacy/infrastructure/operations/read-subject-permissions';

describe('readSubjectPermissions', () => {
  it('filters permission rows by subject and the retention cutoff', async (): Promise<void> => {
    const { database, query } = createPostgresQueryFixture();
    const subjectId = '00000000-0000-4000-8000-000000000001';
    const cutoff = new Date('2026-01-01T00:00:00.000Z');

    await expect(
      readSubjectPermissions(database, {
        userId: subjectId,
        workspaceId: '00000000-0000-4000-8000-000000000002',
        cutoff,
      }),
    ).resolves.toEqual([]);

    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]?.[1]).toContain(subjectId);
    expect(query.mock.calls[0]?.[1]).toContain(cutoff.toISOString());
  });
});
