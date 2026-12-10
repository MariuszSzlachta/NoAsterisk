import { describe, expect, it } from 'vitest';

import { createPersistenceCryptoError } from '#shared/adapters/persistence/crypto/errors/create-persistence-crypto-error';
import { PersistenceCryptoError } from '#shared/adapters/persistence/crypto/errors/create-persistence-crypto-error/persistence-crypto-error';

describe('createPersistenceCryptoError', () => {
  it('creates the named error without changing its message', () => {
    const error = createPersistenceCryptoError('Vault key context mismatch');

    expect(error).toBeInstanceOf(PersistenceCryptoError);
    expect(error.name).toBe('PersistenceCryptoError');
    expect(error.message).toBe('Vault key context mismatch');
  });
});
