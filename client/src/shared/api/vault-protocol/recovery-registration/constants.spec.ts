import { describe, expect, it } from 'vitest';

import { RECOVERY_REGISTRATION_PATHS } from '#shared/api/vault-protocol/recovery-registration/constants';

describe('RECOVERY_REGISTRATION_PATHS', () => {
  it('defines the preparation and confirmation routes', () => {
    expect(RECOVERY_REGISTRATION_PATHS).toEqual({
      prepare: '/users/me/vault/recovery-authority/prepare',
      confirm: '/users/me/vault/recovery-authority/confirm',
    });
  });
});
