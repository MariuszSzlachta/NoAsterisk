import { describe, expect, it } from 'vitest';

import { deriveHkdfAesKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/derive-hkdf-aes-key';
import { importHkdfKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/import-hkdf-key';

describe('deriveHkdfAesKey', () => {
  it('derives an AES-GCM key from HKDF material', async () => {
    const material = await importHkdfKey(new Uint8Array(32));
    const key = await deriveHkdfAesKey(
      material,
      new Uint8Array(16),
      new Uint8Array(16),
    );
    expect(key.algorithm).toMatchObject({ name: 'AES-GCM', length: 256 });
  });
});
