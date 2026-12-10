import { describe, expect, it } from 'vitest';

import { encryptBytes } from '#shared/adapters/persistence/crypto/encrypt-bytes';

describe('encryptBytes', () => {
  it('encrypts bytes with the supplied authenticated data', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const plaintext = new TextEncoder().encode('vault record');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const additionalData = new TextEncoder().encode('transactions|record-1');

    const ciphertext = await encryptBytes(key, plaintext, iv, additionalData);

    expect(ciphertext.byteLength).toBeGreaterThan(plaintext.byteLength);
  });
});
