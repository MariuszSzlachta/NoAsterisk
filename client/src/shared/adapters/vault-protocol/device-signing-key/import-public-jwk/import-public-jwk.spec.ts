import { describe, expect, it } from 'vitest';

import { exportPublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/export-public-jwk';
import { generateDeviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key/generate-device-signing-key';
import { importPublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/import-public-jwk';

describe('importPublicJwk', () => {
  it('imports public key material for signature verification', async () => {
    const pair = await generateDeviceSigningKey();
    const publicJwk = await exportPublicJwk(pair.publicKey);

    const imported = await importPublicJwk(publicJwk);

    expect(imported.type).toBe('public');
    expect(imported.usages).toEqual(['verify']);
  });
});
