import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { buildPostgresRecoveryFixture } from '@vault-protocol/testing/build-postgres-recovery-fixture';

describe('buildPostgresRecoveryFixture', () => {
  it('returns a scoped fixture with distinct persisted identifiers and signing material', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });

    const fixture = await buildPostgresRecoveryFixture(database);

    expect(fixture.scope).toMatchObject({
      keyId: 'synthetic-key',
      deviceId: 'synthetic-device',
    });
    expect(fixture.scope.userId).not.toBe(fixture.scope.workspaceId);
    expect(fixture.scope.vaultId).not.toBe(fixture.scope.workspaceId);
    expect(fixture.keysetId).not.toBe(fixture.deviceRowId);
    expect(fixture.signature.recoverySeed).toHaveLength(32);
    expect(fixture.signature.recoveryPublicKey).toHaveLength(64);
  });
});
