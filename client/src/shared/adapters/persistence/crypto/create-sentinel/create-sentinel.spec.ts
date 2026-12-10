import { describe, expect, it } from 'vitest';

import {
  SENTINEL_COLLECTION,
  SENTINEL_ID,
} from '#shared/adapters/persistence/crypto/constants';
import { createSentinel } from '#shared/adapters/persistence/crypto/create-sentinel';
import { verifySentinel } from '#shared/adapters/persistence/crypto/verify-sentinel';

describe('createSentinel', () => {
  it('creates a vault-verifiable sentinel envelope', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );

    const sentinel = await createSentinel(key);

    expect(sentinel.id).toBe(SENTINEL_ID);
    expect(sentinel.collection).toBe(SENTINEL_COLLECTION);
    await expect(verifySentinel(sentinel, key)).resolves.toBeUndefined();
  });
});
