import { describe, expect, it, vi } from 'vitest';

import { decryptBytes } from '#shared/adapters/persistence/crypto/decrypt-bytes';
import { decryptRecord } from '#shared/adapters/persistence/crypto/decrypt-record';
import { encryptRecord } from '#shared/adapters/persistence/crypto/encrypt-record';

vi.mock('#shared/adapters/persistence/crypto/decrypt-bytes', () => ({
  decryptBytes: vi.fn<typeof decryptBytes>(),
}));

describe('decryptRecord', () => {
  it('preserves the original Web Crypto error as the authentication failure cause', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const envelope = await encryptRecord(
      'transactions',
      'record-1',
      { value: 'record' },
      key,
    );
    const error = new DOMException('Authentication failed', 'OperationError');
    vi.mocked(decryptBytes).mockRejectedValueOnce(error);

    await expect(
      decryptRecord(
        envelope,
        'transactions',
        key,
        (_value): _value is { readonly value: string } => true,
      ),
    ).rejects.toMatchObject({
      name: 'PersistenceCryptoError',
      message: 'Encrypted record authentication failed',
      cause: error,
    });
    expect(error.name).toBe('OperationError');
    expect(error.message).toBe('Authentication failed');
  });
});
