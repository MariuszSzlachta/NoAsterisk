import { describe, expect, it } from 'vitest';

import { isAuthenticatorSelection } from '#shared/api/vault-protocol/webauthn-credentials/is-authenticator-selection';

describe('isAuthenticatorSelection', () => {
  it('accepts supported passkey selection preferences', () => {
    expect(
      isAuthenticatorSelection({
        authenticatorAttachment: 'platform',
        residentKey: 'required',
        requireResidentKey: true,
        userVerification: 'required',
      }),
    ).toBe(true);
  });

  it('rejects an unknown selection field', () => {
    expect(isAuthenticatorSelection({ unknown: true })).toBe(false);
  });
});
