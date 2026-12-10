import { describe, expect, it } from 'vitest';

import { createEncryptedPersistence } from '#shared/adapters/persistence/session/encrypted-persistence';
import { encryptedPersistence } from '#shared/adapters/persistence/session/encrypted-persistence-instance';

describe('encryptedPersistence', () => {
  it('exports the stable application persistence instance', () => {
    expect(encryptedPersistence).toBe(encryptedPersistence);
    expect(encryptedPersistence).not.toBe(createEncryptedPersistence());
  });
});
