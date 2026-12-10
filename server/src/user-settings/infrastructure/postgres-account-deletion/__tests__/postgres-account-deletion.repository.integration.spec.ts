import { randomUUID } from 'node:crypto';
import { describe, expect, it } from '@jest/globals';
import { PostgresAccountDeletionRepository } from '@user-settings/infrastructure/postgres-account-deletion';
import { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import {
  inviteCodes,
  permissions,
  users,
  vaults,
  workspaces,
} from '@shared/infrastructure/database/schema';
import { eq } from 'drizzle-orm';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('Postgres account deletion', () => {
  it('deletes the user-owned graph atomically', async () => {
    const connection = await createPostgresTestConnection();
    const database: DrizzleDatabase = connection.database;
    const userId = randomUUID();
    const workspaceId = randomUUID();
    const inviteCodeId = randomUUID();
    const now = new Date();
    try {
      await database.insert(workspaces).values({
        id: workspaceId,
        name: 'Deletion test workspace',
        createdAt: now,
      });
      await database.insert(users).values({
        id: userId,
        email: `${userId}@example.test`,
        passwordHash: 'hash',
        role: 'Member',
        workspaceId,
        createdAt: now,
        preferences: {
          currency: 'PLN',
          dateFormat: 'DD.MM.YYYY',
          language: 'pl',
          theme: 'dark',
          homePage: 'dashboard',
        },
        tokenVersion: 0,
      });
      await database.insert(vaults).values({
        id: randomUUID(),
        workspaceId,
        encryptedBlob: 'opaque-deletion-test-blob',
        contentHash: 'deletion-vault-hash',
        byteSize: 27,
        revision: 1,
        createdAt: now,
        updatedAt: now,
      });
      await database.insert(permissions).values({
        id: randomUUID(),
        userId,
        resourceType: 'workspace',
        resourceId: workspaceId,
        actions: ['read', 'write'],
        createdAt: now,
      });
      await database.insert(inviteCodes).values({
        id: inviteCodeId,
        code: `DEL${userId.slice(0, 5)}`,
        createdBy: userId,
        status: 'Used',
        createdAt: now,
        expiresAt: null,
        usedBy: userId,
        usedAt: now,
      });

      const repository = new PostgresAccountDeletionRepository(database);
      await repository.deleteUserOwnedData(userId, workspaceId);

      expect(
        await database.select().from(users).where(eq(users.id, userId)),
      ).toHaveLength(0);
      expect(
        await database
          .select()
          .from(workspaces)
          .where(eq(workspaces.id, workspaceId)),
      ).toHaveLength(0);
      expect(
        await database
          .select()
          .from(inviteCodes)
          .where(eq(inviteCodes.id, inviteCodeId)),
      ).toHaveLength(0);
      expect(
        await database
          .select()
          .from(vaults)
          .where(eq(vaults.workspaceId, workspaceId)),
      ).toHaveLength(0);
      expect(
        await database
          .select()
          .from(permissions)
          .where(eq(permissions.userId, userId)),
      ).toHaveLength(0);
    } finally {
      try {
        await database
          .delete(inviteCodes)
          .where(eq(inviteCodes.id, inviteCodeId));
        await database
          .delete(permissions)
          .where(eq(permissions.userId, userId));
        await database
          .delete(vaults)
          .where(eq(vaults.workspaceId, workspaceId));
        await database.delete(users).where(eq(users.id, userId));
        await database.delete(workspaces).where(eq(workspaces.id, workspaceId));
      } catch {
        // Preserve the original integration failure when the database is unavailable.
      }

      await connection.pool.end();
    }
  });
});
