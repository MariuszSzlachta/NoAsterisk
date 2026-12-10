import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { readSubjectVaultOperations } from '@privacy/infrastructure/operations/read-subject-vault-operations';

describe('readSubjectVaultOperations', () => {
  it('reads each operation table within the subject workspace and cutoff', async (): Promise<void> => {
    const { database, query } = createPostgresQueryFixture();
    const userId = '00000000-0000-4000-8000-000000000001';
    const workspaceId = '00000000-0000-4000-8000-000000000002';
    const cutoff = new Date('2026-01-01T00:00:00.000Z');

    await expect(
      readSubjectVaultOperations(database, { userId, workspaceId, cutoff }),
    ).resolves.toEqual([]);

    expect(query).toHaveBeenCalledTimes(4);
    for (const [, parameters] of query.mock.calls) {
      expect(parameters).toContain(userId);
      expect(parameters).toContain(workspaceId);
      expect(parameters).toContain(cutoff.toISOString());
    }
  });
});
