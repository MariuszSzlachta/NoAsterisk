import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import { DEFAULT_PREFERENCES } from '@auth/domain/user-preferences.vo';
import { PostgresUserRepository } from '@auth/infrastructure/postgres-user.repository';
import * as schema from '@shared/infrastructure/database/schema';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('PostgresUserRepository integration', () => {
  it('saves, upserts, finds, checks existence and deletes a user', async () => {
    const connection = await createPostgresTestConnection();
    const { database, pool } = connection;
    const workspaceId = randomUUID();
    const userId = randomUUID();
    const createdAt = new Date('2026-02-01T10:00:00.000Z');
    const consentAt = new Date('2026-02-01T10:05:00.000Z');

    try {
      await database.insert(schema.workspaces).values({
        id: workspaceId,
        name: 'User repository integration',
        createdAt,
      });
      const originalUser = new User(
        userId,
        `${userId}@example.test`,
        'synthetic-password-hash',
        UserRole.Member,
        workspaceId,
        createdAt,
        'Original name',
        DEFAULT_PREFERENCES,
        0,
        'privacy-alpha-1',
        'terms-alpha-1',
        consentAt,
      );
      const repository = new PostgresUserRepository(database);
      await repository.save(originalUser);

      await expect(repository.findById(userId)).resolves.toEqual(originalUser);
      await expect(repository.findByEmail(originalUser.email)).resolves.toEqual(
        originalUser,
      );
      await expect(repository.existsByEmail(originalUser.email)).resolves.toBe(
        true,
      );
      await expect(
        repository.existsByEmail('unknown@example.test'),
      ).resolves.toBe(false);
      await expect(repository.findAll()).resolves.toContainEqual(originalUser);

      const updatedUser = originalUser
        .updateDisplayName('Updated name')
        .updatePreferences({ language: 'en' })
        .incrementTokenVersion();
      await repository.save(updatedUser);

      await expect(repository.findById(userId)).resolves.toEqual(updatedUser);

      await repository.delete(userId);

      await expect(repository.findById(userId)).resolves.toBeUndefined();
      await expect(repository.existsByEmail(originalUser.email)).resolves.toBe(
        false,
      );
    } finally {
      await database.delete(schema.users).where(eq(schema.users.id, userId));
      await database
        .delete(schema.workspaces)
        .where(eq(schema.workspaces.id, workspaceId));
      await pool.end();
    }
  });
});
