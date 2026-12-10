import { randomUUID } from 'node:crypto';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import { deleteOlderSnapshots } from '@vault-protocol/infrastructure/postgres-sync-snapshot.repository/delete-older-snapshots';

describe('deleteOlderSnapshots', () => {
  it('returns zero when no older snapshots exist for the vault', async () => {
    const connection = await createPostgresTestConnection();
    try {
      await expect(
        deleteOlderSnapshots(connection.database, randomUUID(), 2),
      ).resolves.toBe(0);
    } finally {
      await connection.pool.end();
    }
  });
});
