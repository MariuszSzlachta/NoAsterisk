import { describe, expect, it } from 'vitest';

import { signedEnrollmentPaths } from '#shared/api/vault-protocol/signed-enrollment/constants';

describe('signedEnrollmentPaths', () => {
  it('keeps the signed enrollment API paths immutable', () => {
    expect(signedEnrollmentPaths).toEqual({
      prepare: '/users/me/vault/enrollment/v2/prepare',
      finalize: '/users/me/vault/enrollment/v2/finalize',
      confirm: '/users/me/vault/enrollment/v2/confirm',
    });
    expect(Object.isFrozen(signedEnrollmentPaths)).toBe(true);
  });
});
