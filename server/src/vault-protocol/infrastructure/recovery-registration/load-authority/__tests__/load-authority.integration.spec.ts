import { eq } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { vaultDevices } from '@shared/infrastructure/database/schema';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import { loadRecoveryRegistrationAuthority } from '@vault-protocol/infrastructure/recovery-registration/load-authority';
import { buildPostgresRecoveryFixture } from '@vault-protocol/testing/build-postgres-recovery-fixture';

describe('loadRecoveryRegistrationAuthority', () => {
  const connectionPromise = createPostgresTestConnection();
  const databasePromise = connectionPromise.then(
    (connection): DrizzleDatabase => connection.database,
  );

  afterAll(async () => {
    await (await connectionPromise).pool.end();
  });

  it('should select the exact account/workspace/vault/key/device and preserve SQL absence', async () => {
    const database = await databasePromise;
    const fixture = await buildPostgresRecoveryFixture(database);
    const authority = await database.transaction((transaction) =>
      loadRecoveryRegistrationAuthority(transaction, fixture.scope),
    );
    expect(authority).toEqual({
      ...fixture.scope,
      keysetId: fixture.keysetId,
      protocolVersion: '2',
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      signingPublicKey: fixture.signature.devicePublicKey,
      recoveryPublicKey: null,
      deviceStatus: 'active',
      isDeviceRevoked: false,
    });
  });

  it('should not return an authority for another account, key or device', async () => {
    const database = await databasePromise;
    const fixture = await buildPostgresRecoveryFixture(database);
    await expect(
      database.transaction((transaction) =>
        loadRecoveryRegistrationAuthority(transaction, {
          ...fixture.scope,
          userId: '00000000-0000-4000-8000-000000000099',
        }),
      ),
    ).resolves.toBeUndefined();
    await expect(
      database.transaction((transaction) =>
        loadRecoveryRegistrationAuthority(transaction, {
          ...fixture.scope,
          keyId: 'other-key',
        }),
      ),
    ).resolves.toBeUndefined();
    await expect(
      database.transaction((transaction) =>
        loadRecoveryRegistrationAuthority(transaction, {
          ...fixture.scope,
          deviceId: 'other-device',
        }),
      ),
    ).resolves.toBeUndefined();
  });

  it('should preserve revoked status so the domain cannot authorize a stale prepared challenge', async () => {
    const database = await databasePromise;
    const fixture = await buildPostgresRecoveryFixture(database);
    await database
      .update(vaultDevices)
      .set({ status: 'revoked', revoked: true })
      .where(eq(vaultDevices.id, fixture.deviceRowId));
    const authority = await database.transaction((transaction) =>
      loadRecoveryRegistrationAuthority(transaction, fixture.scope),
    );
    expect(authority).toMatchObject({
      deviceStatus: 'revoked',
      isDeviceRevoked: true,
    });
  });
});
