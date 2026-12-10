import { randomUUID } from 'node:crypto';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import { PostgresSyncSnapshotRepository } from '@vault-protocol/infrastructure/postgres-sync-snapshot.repository';

describe('PostgresSyncSnapshotRepository', () => {
  it('returns undefined when the scoped vault has no snapshots', async () => {
    const connection = await createPostgresTestConnection();
    try {
      const repository = new PostgresSyncSnapshotRepository(
        connection.database,
      );
      await expect(
        repository.findLatest(randomUUID(), randomUUID(), randomUUID()),
      ).resolves.toBeUndefined();
    } finally {
      await connection.pool.end();
    }
  });
});
