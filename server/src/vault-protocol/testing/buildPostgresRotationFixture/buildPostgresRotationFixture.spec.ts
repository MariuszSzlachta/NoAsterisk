import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { buildPostgresRotationFixture } from '@vault-protocol/testing/buildPostgresRotationFixture';

describe('buildPostgresRotationFixture', () => {
  it('derives a next-root request from the recovery fixture scope', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });

    const fixture = await buildPostgresRotationFixture(database);

    expect(fixture.request).toMatchObject({
      userId: fixture.scope.userId,
      workspaceId: fixture.scope.workspaceId,
      vaultId: fixture.scope.vaultId,
      deviceId: fixture.scope.deviceId,
      currentKeyId: fixture.scope.keyId,
      nextKeyId: 'next-key',
      envelopePurpose: 'device-wrap',
      envelope: 'opaque-next-envelope',
      passkeyEnvelope: 'opaque-secondary-envelope',
    });
    expect(fixture.nextSignature.recoverySeed).toHaveLength(32);
    expect(fixture.nextSignature.recoveryPublicKey).not.toBe(
      fixture.signature.recoveryPublicKey,
    );
    expect(fixture.nextSignature.devicePublicKey).toBe(
      fixture.signature.devicePublicKey,
    );
  });
});
