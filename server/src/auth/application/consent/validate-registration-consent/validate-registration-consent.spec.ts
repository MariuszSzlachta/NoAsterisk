import { REGISTRATION_CONSENT } from '@auth/application/consent/registration-consent';
import { validateRegistrationConsent } from '@auth/application/consent/validate-registration-consent';

describe('validateRegistrationConsent', () => {
  it('accepts the current privacy policy and terms versions', () => {
    expect(() => {
      validateRegistrationConsent(
        REGISTRATION_CONSENT.privacyPolicyVersion,
        REGISTRATION_CONSENT.termsVersion,
      );
    }).not.toThrow();
  });

  it.each([
    [
      'outdated privacy policy',
      'privacy-v0',
      REGISTRATION_CONSENT.termsVersion,
    ],
    ['outdated terms', REGISTRATION_CONSENT.privacyPolicyVersion, 'terms-v0'],
  ])('rejects consent with %s', (_case, privacyPolicyVersion, termsVersion) => {
    expect(() => {
      validateRegistrationConsent(privacyPolicyVersion, termsVersion);
    }).toThrow('Registration consent is required');
  });
});
