import { describe, expect, it } from 'vitest';

import { encrypt } from '#shared/adapters/vault-protocol/vault-protocol-utils/encrypt';
import { importHkdfKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/import-hkdf-key';

describe('encrypt', () => {
  it('returns a protocol header and base64 ciphertext', async () => {
    const hkdf = await importHkdfKey(new Uint8Array(32).fill(4));
    const key = await crypto.subtle.deriveKey(
      {
        name: 'HKDF',
        salt: new Uint8Array(16),
        info: new Uint8Array(16),
        hash: 'SHA-256',
      },
      hkdf,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const result = await encrypt(
      'record',
      new Uint8Array(),
      key,
      new Uint8Array(12),
    );
    expect(result.header.nonce).toBe('AAAAAAAAAAAAAAAA');
    expect(result.ciphertext.length).toBeGreaterThan(0);
  });
});
