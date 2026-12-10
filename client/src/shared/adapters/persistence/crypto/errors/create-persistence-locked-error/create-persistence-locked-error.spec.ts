import { describe, expect, it } from 'vitest';

import { createPersistenceLockedError } from '#shared/adapters/persistence/crypto/errors/create-persistence-locked-error';

describe('createPersistenceLockedError', () => {
  it('creates a typed error with a stable message', () => {
    const error = createPersistenceLockedError();

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('PersistenceLockedError');
    expect(error.message).toBe('Encrypted financial persistence is locked');
  });
});
