import { describe, expect, it } from 'vitest';

import { exportPublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/export-public-jwk';
import { generateDeviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key/generate-device-signing-key';

describe('exportPublicJwk', () => {
  it('exports public P-256 key material without private key data', async () => {
    const pair = await generateDeviceSigningKey();

    const publicJwk = await exportPublicJwk(pair.publicKey);

    expect(publicJwk).toMatchObject({ kty: 'EC', crv: 'P-256' });
    expect(publicJwk).not.toHaveProperty('d');
  });
});
