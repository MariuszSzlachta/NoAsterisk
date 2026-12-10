import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresVaultRotationRepository } from '@vault-protocol/infrastructure/postgres-vault-rotation.repository';

describe('PostgresVaultRotationRepository', () => {
  it('rejects rotation when the current vault key is absent', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const repository = new PostgresVaultRotationRepository(database);

    await expect(
      repository.rotate({
        userId: 'user-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        deviceId: 'device-1',
        currentKeyId: 'current-key',
        nextKeyId: 'next-key',
        envelopePurpose: 'device-wrap',
        envelope: 'opaque-envelope',
        protocolVersion: '2',
        cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
        idempotencyKey: 'rotation-1',
      }),
    ).rejects.toThrow('Vault key has changed');
  });
});
