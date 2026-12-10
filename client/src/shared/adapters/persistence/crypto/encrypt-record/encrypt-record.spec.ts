import { describe, expect, it } from 'vitest';

import { decryptRecord } from '#shared/adapters/persistence/crypto/decrypt-record';
import { encryptRecord } from '#shared/adapters/persistence/crypto/encrypt-record';

describe('encryptRecord', () => {
  it('creates an authenticated envelope that decrypts to the record', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const record = { id: 'transaction-1', amount: -42.5 };

    const envelope = await encryptRecord(
      'transactions',
      record.id,
      record,
      key,
      1_767_139_200_000,
    );

    expect(envelope.id).toBe(record.id);
    expect(envelope.collection).toBe('transactions');
    expect(envelope.updatedAt).toBe(1_767_139_200_000);
    await expect(
      decryptRecord(
        envelope,
        'transactions',
        key,
        (value): value is typeof record =>
          'id' in value &&
          typeof value.id === 'string' &&
          'amount' in value &&
          typeof value.amount === 'number',
      ),
    ).resolves.toEqual(record);
  });
});
