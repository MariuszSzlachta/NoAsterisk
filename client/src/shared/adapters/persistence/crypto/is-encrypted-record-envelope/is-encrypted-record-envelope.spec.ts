import { describe, expect, it } from 'vitest';

import {
  CRYPTO_VERSION,
  IV_LENGTH,
} from '#shared/adapters/persistence/crypto/constants';
import { isEncryptedRecordEnvelope } from '#shared/adapters/persistence/crypto/is-encrypted-record-envelope';

describe('isEncryptedRecordEnvelope', () => {
  it('checks collection, identifiers and cryptographic buffer lengths', () => {
    const envelope = {
      id: 'transaction-1',
      collection: 'transactions',
      ciphertext: new ArrayBuffer(16),
      iv: new ArrayBuffer(IV_LENGTH),
      cryptoVersion: CRYPTO_VERSION,
      updatedAt: 1_767_139_200_000,
    };

    expect(isEncryptedRecordEnvelope(envelope, 'transactions')).toBe(true);
    expect(isEncryptedRecordEnvelope(envelope, 'categories')).toBe(false);
    expect(
      isEncryptedRecordEnvelope({ ...envelope, id: '' }, 'transactions'),
    ).toBe(false);
    expect(
      isEncryptedRecordEnvelope(
        { ...envelope, iv: new ArrayBuffer(IV_LENGTH - 1) },
        'transactions',
      ),
    ).toBe(false);
    expect(
      isEncryptedRecordEnvelope(
        { ...envelope, ciphertext: 'encrypted' },
        'transactions',
      ),
    ).toBe(false);
  });
});
