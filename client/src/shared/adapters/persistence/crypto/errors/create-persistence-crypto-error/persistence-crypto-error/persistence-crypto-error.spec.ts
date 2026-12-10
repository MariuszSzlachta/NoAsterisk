import { describe, expect, it } from 'vitest';

import { PersistenceCryptoError } from '#shared/adapters/persistence/crypto/errors/create-persistence-crypto-error/persistence-crypto-error';

describe('PersistenceCryptoError', () => {
  it('preserves the supplied message and its error name', () => {
    const error = new PersistenceCryptoError(
      'Invalid encrypted database metadata',
    );

    expect(error.name).toBe('PersistenceCryptoError');
    expect(error.message).toBe('Invalid encrypted database metadata');
  });
});
