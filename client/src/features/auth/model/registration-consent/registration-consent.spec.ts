import { describe, expect, it } from 'vitest';

import { REGISTRATION_CONSENT } from '#features/auth/model/registration-consent';

describe('REGISTRATION_CONSENT', () => {
  it('keeps the active consent versions immutable', () => {
    expect(REGISTRATION_CONSENT).toEqual({
      privacyPolicyVersion: 'privacy-alpha-1',
      termsVersion: 'terms-alpha-1',
    });
    expect(Object.isFrozen(REGISTRATION_CONSENT)).toBe(true);
  });
});
