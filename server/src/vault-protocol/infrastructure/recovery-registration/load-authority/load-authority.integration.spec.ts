import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import { loadRecoveryRegistrationAuthority } from '@vault-protocol/infrastructure/recovery-registration/load-authority';
import { buildPostgresRecoveryFixture } from '@vault-protocol/testing/build-postgres-recovery-fixture';

describe('loadRecoveryRegistrationAuthority', () => {
  it('should return the authority for the full account/workspace/vault/key/device scope', async () => {
    const connection = await createPostgresTestConnection();
    try {
      const fixture = await buildPostgresRecoveryFixture(connection.database);
      const authority = await connection.database.transaction((transaction) =>
        loadRecoveryRegistrationAuthority(transaction, fixture.scope),
      );

      expect(authority).toMatchObject({
        ...fixture.scope,
        keysetId: fixture.keysetId,
        protocolVersion: '2',
        cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
        signingPublicKey: fixture.signature.devicePublicKey,
        recoveryPublicKey: null,
        deviceStatus: 'active',
        isDeviceRevoked: false,
      });
    } finally {
      await connection.pool.end();
    }
  });

  it('should return undefined when the account scope does not match', async () => {
    const connection = await createPostgresTestConnection();
    try {
      const fixture = await buildPostgresRecoveryFixture(connection.database);
      const authority = await connection.database.transaction((transaction) =>
        loadRecoveryRegistrationAuthority(transaction, {
          ...fixture.scope,
          userId: '00000000-0000-4000-8000-000000000099',
        }),
      );

      expect(authority).toBeUndefined();
    } finally {
      await connection.pool.end();
    }
  });
});
