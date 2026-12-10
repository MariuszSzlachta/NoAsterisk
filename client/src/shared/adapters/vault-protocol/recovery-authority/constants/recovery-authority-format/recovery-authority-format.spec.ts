import { describe, expect, it } from 'vitest';

import { recoveryAuthorityFormat } from '#shared/adapters/vault-protocol/recovery-authority/constants';

describe('recoveryAuthorityFormat', () => {
  it('defines the recovery authority cryptographic field sizes', () => {
    expect(recoveryAuthorityFormat).toEqual({
      seedBytes: 32,
      publicKeyBytes: 32,
      signatureBytes: 64,
      maxMessageBytes: 65_536,
    });
  });
});
