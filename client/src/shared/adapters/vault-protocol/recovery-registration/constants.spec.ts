import { describe, expect, it } from 'vitest';

import { recoveryRegistrationFormat } from '#shared/adapters/vault-protocol/recovery-registration/constants';

describe('recoveryRegistrationFormat', () => {
  it('keeps the registered wire domain, version and cipher suite stable', () => {
    expect(recoveryRegistrationFormat).toEqual({
      domain: 'budgetflow/recovery-authority-registration/v2',
      version: 2,
      suite: 'HKDF-SHA256/AES-256-GCM',
    });
  });
});
