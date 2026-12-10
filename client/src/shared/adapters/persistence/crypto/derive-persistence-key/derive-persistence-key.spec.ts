import { describe, expect, it } from 'vitest';

import { derivePersistenceKey } from '#shared/adapters/persistence/crypto/derive-persistence-key';

describe('derivePersistenceKey', () => {
  it('returns a non-extractable AES key for encryption and decryption', async () => {
    const key = await derivePersistenceKey(
      'synthetic-passphrase',
      new Uint8Array(16).buffer,
    );

    expect(key.algorithm.name).toBe('AES-GCM');
    expect(key.extractable).toBe(false);
    expect(key.usages).toEqual(['encrypt', 'decrypt']);
  });
});
