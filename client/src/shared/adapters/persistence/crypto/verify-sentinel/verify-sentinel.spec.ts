import { describe, expect, it } from 'vitest';

import {
  SENTINEL_COLLECTION,
  SENTINEL_ID,
} from '#shared/adapters/persistence/crypto/constants';
import { createSentinel } from '#shared/adapters/persistence/crypto/create-sentinel';
import { encryptRecord } from '#shared/adapters/persistence/crypto/encrypt-record';
import { verifySentinel } from '#shared/adapters/persistence/crypto/verify-sentinel';

describe('verifySentinel', () => {
  it('accepts a sentinel encrypted with the vault key', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const sentinel = await createSentinel(key);

    await expect(verifySentinel(sentinel, key)).resolves.toBeUndefined();
  });

  it('rejects a sentinel with a different id', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const sentinel = await createSentinel(key);

    await expect(
      verifySentinel({ ...sentinel, id: 'wrong-sentinel' }, key),
    ).rejects.toThrow('Vault verification failed');
  });

  it('rejects a decrypted record with the wrong sentinel value', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const sentinel = await encryptRecord(
      SENTINEL_COLLECTION,
      SENTINEL_ID,
      { value: 'wrong-value' },
      key,
    );

    await expect(verifySentinel(sentinel, key)).rejects.toThrow(
      'Vault verification failed',
    );
  });

  it('rejects a decrypted record without the expected shape', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const sentinel = await encryptRecord(
      SENTINEL_COLLECTION,
      SENTINEL_ID,
      [],
      key,
    );

    await expect(verifySentinel(sentinel, key)).rejects.toThrow(
      'failed validation',
    );
  });
});
