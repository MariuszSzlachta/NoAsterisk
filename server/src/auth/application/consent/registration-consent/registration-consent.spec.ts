import { REGISTRATION_CONSENT } from '@auth/application/consent/registration-consent';

describe('REGISTRATION_CONSENT', () => {
  it('exposes the immutable current document versions used at registration', () => {
    expect(REGISTRATION_CONSENT).toEqual({
      privacyPolicyVersion: 'privacy-alpha-1',
      termsVersion: 'terms-alpha-1',
    });
    expect(Object.isFrozen(REGISTRATION_CONSENT)).toBe(true);
  });
});
