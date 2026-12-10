import { describe, expect, it } from 'vitest';

import { importEphemeralPublicKey } from '#shared/adapters/vault-protocol/trusted-device-enrollment/import-ephemeral-public-key';

describe('importEphemeralPublicKey', () => {
  it('imports a P-256 ECDH public key with no private operations', async () => {
    const pair = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      ['deriveBits'],
    );
    const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);

    const imported = await importEphemeralPublicKey(publicJwk);

    expect(imported.type).toBe('public');
    expect(imported.usages).toEqual([]);
  });
});
