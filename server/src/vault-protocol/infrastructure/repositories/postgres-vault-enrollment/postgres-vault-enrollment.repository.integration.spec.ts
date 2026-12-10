import { randomUUID } from 'node:crypto';
import { describe, expect, it } from '@jest/globals';
import { eq } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { vaults, workspaces } from '@shared/infrastructure/database/schema';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import { PostgresVaultEnrollmentRepository } from '@vault-protocol/infrastructure/repositories/postgres-vault-enrollment';

describe('PostgresVaultEnrollmentRepository PostgreSQL integration', () => {
  it('rejects first-time recovery enrollment when a workspace already has a vault', async () => {
    const connection = await createPostgresTestConnection();
    const database: DrizzleDatabase = connection.database;
    const workspaceId = randomUUID();
    const vaultId = randomUUID();
    const now = new Date();

    await database.insert(workspaces).values({
      id: workspaceId,
      name: 'Enrollment repository test workspace',
      createdAt: now,
    });
    await database.insert(vaults).values({
      id: vaultId,
      workspaceId,
      encryptedBlob: '',
      contentHash: '',
      byteSize: 0,
      revision: 0,
      createdAt: now,
      updatedAt: now,
    });

    try {
      await expect(
        new PostgresVaultEnrollmentRepository(database).prepare(
          randomUUID(),
          workspaceId,
          'enrollment-test-device',
        ),
      ).rejects.toThrow('Vault already exists in workspace');
    } finally {
      await database.delete(vaults).where(eq(vaults.id, vaultId));
      await database.delete(workspaces).where(eq(workspaces.id, workspaceId));
      await connection.pool.end();
    }
  });
});
