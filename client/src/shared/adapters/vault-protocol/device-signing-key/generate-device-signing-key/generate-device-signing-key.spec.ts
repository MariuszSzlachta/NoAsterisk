import { describe, expect, it } from 'vitest';

import { generateDeviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key/generate-device-signing-key';

describe('generateDeviceSigningKey', () => {
  it('creates a non-extractable private signing key and a public verification key', async () => {
    const pair = await generateDeviceSigningKey();

    expect(pair.privateKey.extractable).toBe(false);
    expect(pair.privateKey.usages).toEqual(['sign']);
    expect(pair.publicKey.extractable).toBe(true);
    expect(pair.publicKey.usages).toEqual(['verify']);
  });
});
