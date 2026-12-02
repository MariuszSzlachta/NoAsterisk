import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { PostgresUserRepository } from '@auth/infrastructure/postgres-user.repository';
import { PostgresVaultDeviceRepository } from '@vault-protocol/infrastructure/postgres-vault-device.repository';
import { PostgresAccountDeletionRepository } from '@user-settings/infrastructure/postgres-account-deletion.repository';
import { PostgresSubjectDataRepository } from '@privacy/infrastructure/repositories/postgres-subject-data';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import type { PostgresTestConnection } from '@shared/testing/postgres-test-connection/postgres-test-connection';
import {
  users,
  workspaces,
  inviteCodes,
  permissions,
  webauthnCredentials,
  vaults,
  vaultKeysets,
  vaultDevices,
  vaultSyncSnapshots,
} from '@shared/infrastructure/database/schema';
import type { BackendDataSource } from '@privacy/domain/aggregates/data-access-request/types';

describe('Verified subject reads against migrated PostgreSQL', () => {
  let connection: PostgresTestConnection;
  let closeConnection: (() => Promise<void>) | undefined;
  beforeAll(async () => {
    connection = await createPostgresTestConnection();
    closeConnection = () => connection.pool.end();
  });
  afterAll(async () => {
    await closeConnection?.();
  });

  it('isolates two accounts in the same workspace and returns no active matches after deletion', async () => {
    const db = connection.database;
    const workspaceId = randomUUID();
    const primary = randomUUID();
    const other = randomUUID();
    const inviteId = randomUUID();
    const vaultId = randomUUID();
    const keysetId = randomUUID();
    const inviteSecret = `T${inviteId.slice(0, 7)}`;
    const at = new Date('2026-03-01T10:00:00.000Z');
    await db.insert(workspaces).values({
      id: workspaceId,
      name: 'Fictional shared workspace',
      createdAt: at,
    });
    try {
      await db.insert(users).values(
        [primary, other].map((id) => ({
          id,
          email: `${id}@example.test`,
          passwordHash: 'synthetic-password-verifier',
          role: 'Member',
          workspaceId,
          createdAt: at,
        })),
      );
      await db.insert(permissions).values(
        [primary, other].map((userId) => ({
          id: randomUUID(),
          userId,
          resourceType: 'workspace',
          resourceId: workspaceId,
          actions: ['read'],
          createdAt: at,
        })),
      );
      await db.insert(inviteCodes).values({
        id: inviteId,
        code: inviteSecret,
        createdBy: other,
        usedBy: primary,
        status: 'Used',
        createdAt: at,
        usedAt: at,
      });
      await db.insert(webauthnCredentials).values(
        [primary, other].map((userId) => ({
          id: randomUUID(),
          userId,
          credentialId: `credential-${userId}`,
          publicKey: 'fixture-public-key',
          counter: '1',
          createdAt: at,
          revokedAt: at,
        })),
      );
      await db.insert(vaults).values({
        id: vaultId,
        workspaceId,
        encryptedBlob: 'private-legacy-ciphertext',
        contentHash: 'synthetic-hash',
        byteSize: 64,
        revision: 1,
        createdAt: at,
        updatedAt: at,
      });
      await db.insert(vaultKeysets).values({
        id: keysetId,
        vaultId,
        keyId: 'test-key',
        protocolVersion: '2',
        cryptoSuite: 'synthetic-suite',
        createdAt: at,
        updatedAt: at,
      });
      const devices = [primary, other].map((userId) => ({
        id: randomUUID(),
        userId,
        keysetId,
        deviceId: `device-${userId}`,
        status: 'active',
        createdAt: at,
        lastSeenAt: at,
      }));
      await db.insert(vaultDevices).values(devices);
      await db.insert(vaultSyncSnapshots).values(
        devices.map(({ id }, index) => ({
          id: randomUUID(),
          vaultId,
          deviceId: id,
          keyId: 'test-key',
          revision: index + 1,
          envelopeHash: `envelope-${String(index)}`,
          previousEnvelopeHash: 'previous-envelope',
          header: 'fixture-header',
          ciphertext: 'private-snapshot-ciphertext',
          signature: `signature-${String(index)}`,
          createdAt: at,
        })),
      );
      const reader = new PostgresSubjectDataRepository(
        db,
        new PostgresUserRepository(db),
        new PostgresVaultDeviceRepository(db),
      );
      const scope: readonly BackendDataSource[] = [
        'Account',
        'Permissions',
        'Invitations',
        'Passkeys',
        'Devices',
        'Vault',
      ];
      const lookup = {
        accountId: primary,
        receivedAt: at.toISOString(),
        scope,
      };
      const sections = await reader.read(lookup);
      expect(sections.map(({ outcome }) => outcome)).toEqual([
        'Found',
        'Found',
        'Found',
        'Found',
        'Found',
        'Found',
      ]);
      const serialized = JSON.stringify(sections);
      expect(serialized).toContain(`credential-${primary}`);
      expect(serialized).toContain(`${primary}@example.test`);
      expect(serialized).toContain(`device-${primary}`);
      expect(serialized).toContain('signature-0');
      expect(serialized).not.toContain('signature-1');
      expect(serialized).not.toContain('private-snapshot-ciphertext');
      expect(serialized).not.toContain('private-legacy-ciphertext');
      expect(serialized).not.toContain(other);
      expect(serialized).not.toContain(inviteSecret);
      expect(serialized).not.toContain('synthetic-password-verifier');
      await new PostgresAccountDeletionRepository(db).deleteUserOwnedData(
        primary,
        workspaceId,
      );
      await expect(reader.read(lookup)).resolves.toEqual(
        scope.map((source) => ({ source, outcome: 'NoMatch', values: [] })),
      );
      const different = await reader.read({
        ...lookup,
        accountId: other,
        scope: ['Account'],
      });
      expect(JSON.stringify(different)).toContain(`${other}@example.test`);
    } finally {
      await db.delete(inviteCodes).where(eq(inviteCodes.id, inviteId));
      await db.delete(vaults).where(eq(vaults.id, vaultId));
      await db.delete(users).where(eq(users.workspaceId, workspaceId));
      await db.delete(workspaces).where(eq(workspaces.id, workspaceId));
    }
  });
});
