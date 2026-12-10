import { describe, expect, it } from 'vitest';

import { importHkdfKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/import-hkdf-key';

describe('importHkdfKey', () => {
  it('imports non-extractable HKDF material for derivation', async () => {
    const key = await importHkdfKey(new Uint8Array(32));
    expect(key.extractable).toBe(false);
    expect(key.algorithm.name).toBe('HKDF');
    expect(key.usages).toEqual(['deriveKey']);
  });
});
