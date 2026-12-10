import { describe, expect, it } from 'vitest';

import { VaultDecryptionError } from '#features/user-settings/errors/vault-decryption-error';

describe('VaultDecryptionError', () => {
  it('identifies decryption failures as an Error with a stable name', () => {
    const error = new VaultDecryptionError('Vault could not be decrypted');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('VaultDecryptionError');
    expect(error.message).toBe('Vault could not be decrypted');
  });
});
