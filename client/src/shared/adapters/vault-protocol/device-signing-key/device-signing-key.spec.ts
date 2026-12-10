import { describe, expect, it } from 'vitest';

import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';

describe('deviceSigningKey', () => {
  it('exposes the public key operations through an immutable facade', async () => {
    expect(Object.isFrozen(deviceSigningKey)).toBe(true);

    const pair = await deviceSigningKey.generate();
    const publicJwk = await deviceSigningKey.exportPublicJwk(pair.publicKey);

    expect(pair.privateKey.extractable).toBe(false);
    expect(publicJwk).toMatchObject({ kty: 'EC', crv: 'P-256' });
    expect(publicJwk).not.toHaveProperty('d');
  });
});
