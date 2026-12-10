import { describe, expect, it } from 'vitest';

import { decrypt } from '#shared/adapters/vault-protocol/vault-protocol-utils/decrypt';
import { encrypt } from '#shared/adapters/vault-protocol/vault-protocol-utils/encrypt';
import { importHkdfKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/import-hkdf-key';

describe('decrypt', () => {
  it('recovers plaintext produced with the same AES key and AAD', async () => {
    const material = new Uint8Array(32).fill(7);
    const hkdf = await importHkdfKey(material);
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
    const encrypted = await encrypt(
      'record',
      new Uint8Array([1]),
      key,
      new Uint8Array(12),
    );
    expect(
      await decrypt(
        encrypted.ciphertext,
        encrypted.header.nonce,
        new Uint8Array([1]),
        key,
      ),
    ).toBe('record');
  });
});
