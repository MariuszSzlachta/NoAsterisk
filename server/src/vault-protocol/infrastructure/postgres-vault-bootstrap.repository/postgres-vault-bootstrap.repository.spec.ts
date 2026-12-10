import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresVaultBootstrapRepository } from '@vault-protocol/infrastructure/postgres-vault-bootstrap.repository';

describe('PostgresVaultBootstrapRepository', () => {
  it('returns an empty bootstrap when the workspace has no vault', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const repository = new PostgresVaultBootstrapRepository(database);

    const bootstrap = await repository.get('user-1', 'workspace-1', 'device-1');

    expect(bootstrap).toEqual({
      status: 'empty',
      deviceId: 'device-1',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    });
  });
});
