import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresServerShareRepository } from '@vault-protocol/infrastructure/postgres-server-share.repository';

describe('PostgresServerShareRepository', () => {
  it('returns no share when the scoped active device has no persisted share', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const repository = new PostgresServerShareRepository(database);

    const share = await repository.issue('user-1', 'workspace-1', 'device-1');

    expect(share).toBeUndefined();
  });
});
