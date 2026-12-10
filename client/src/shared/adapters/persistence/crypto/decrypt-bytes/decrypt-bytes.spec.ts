import { describe, expect, it } from 'vitest';

import { decryptBytes } from '#shared/adapters/persistence/crypto/decrypt-bytes';

describe('decryptBytes', () => {
  it('restores bytes encrypted by AES-GCM with the same IV and AAD', async () => {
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
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData },
      key,
      plaintext,
    );

    const decrypted = await decryptBytes(
      key,
      ciphertext,
      iv.slice().buffer,
      additionalData.slice().buffer,
    );

    expect(new TextDecoder().decode(decrypted)).toBe('vault record');
  });
});
