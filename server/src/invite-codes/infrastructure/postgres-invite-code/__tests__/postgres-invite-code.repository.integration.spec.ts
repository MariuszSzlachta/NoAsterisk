import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { PostgresInviteCodeRepository } from '@invite-codes/infrastructure/postgres-invite-code';
import * as schema from '@shared/infrastructure/database/schema';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('PostgresInviteCodeRepository integration', () => {
  it('saves, retrieves and deletes an invite code', async () => {
    const connection = await createPostgresTestConnection();
    const { database, pool } = connection;
    const workspaceId = randomUUID();
    const userId = randomUUID();
    const inviteCodeId = randomUUID();
    const createdAt = new Date();

    try {
      await database.insert(schema.workspaces).values({
        id: workspaceId,
        name: 'Invite code repository integration',
        createdAt,
      });
      await database.insert(schema.users).values({
        id: userId,
        email: `${userId}@example.test`,
        passwordHash: 'integration-test-hash',
        role: 'Member',
        workspaceId,
        createdAt,
        preferences: {
          currency: 'PLN',
          dateFormat: 'DD.MM.YYYY',
          language: 'pl',
          theme: 'dark',
          homePage: 'dashboard',
        },
        tokenVersion: 0,
      });

      const inviteCode = new InviteCode(
        inviteCodeId,
        'DBTEST01',
        userId,
        InviteCodeStatus.Available,
        createdAt,
        undefined,
        undefined,
        undefined,
      );
      const repository = new PostgresInviteCodeRepository(database);
      await repository.save(inviteCode);

      await expect(repository.findById(inviteCodeId)).resolves.toEqual(
        inviteCode,
      );
      await expect(repository.findByCode(inviteCode.code)).resolves.toEqual(
        inviteCode,
      );
      await expect(repository.findAll()).resolves.toContainEqual(inviteCode);

      await repository.delete(inviteCodeId);

      await expect(repository.findById(inviteCodeId)).resolves.toBeUndefined();
    } finally {
      await database
        .delete(schema.inviteCodes)
        .where(eq(schema.inviteCodes.id, inviteCodeId));
      await database.delete(schema.users).where(eq(schema.users.id, userId));
      await database
        .delete(schema.workspaces)
        .where(eq(schema.workspaces.id, workspaceId));
      await pool.end();
    }
  });
});
