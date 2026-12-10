import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresVaultSecurityRepository } from '@vault-protocol/infrastructure/postgres-vault-security';

describe('PostgresVaultSecurityRepository', () => {
  it('rejects passkey unlock when the scoped device is absent', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const repository = new PostgresVaultSecurityRepository(database);

    await expect(
      repository.enablePasskeyUnlock({
        userId: 'user-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
        passkeyEnvelope: 'opaque-passkey-envelope',
      }),
    ).rejects.toThrow('Vault device not found');
  });
});
