import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresRecoveryRegistrationRepository } from '@vault-protocol/infrastructure/repositories/postgres-recovery-registration';

describe('PostgresRecoveryRegistrationRepository', () => {
  it('returns no pending registration when the scoped challenge is absent', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const repository = new PostgresRecoveryRegistrationRepository(database);

    const registration = await repository.findPending(
      {
        userId: 'user-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
      },
      'missing-challenge',
    );

    expect(registration).toBeUndefined();
  });
});
