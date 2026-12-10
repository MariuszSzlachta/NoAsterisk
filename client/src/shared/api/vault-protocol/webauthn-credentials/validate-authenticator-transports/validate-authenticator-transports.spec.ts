import { describe, expect, it } from 'vitest';

import { validateAuthenticatorTransports } from '#shared/api/vault-protocol/webauthn-credentials/validate-authenticator-transports';

describe('validateAuthenticatorTransports', () => {
  it('returns a copy of the supported transport list', () => {
    const transports = ['internal', 'usb'];

    expect(validateAuthenticatorTransports(transports)).toEqual(transports);
    expect(validateAuthenticatorTransports(transports)).not.toBe(transports);
  });

  it('rejects any unsupported transport', () => {
    expect(() =>
      validateAuthenticatorTransports(['internal', 'serial']),
    ).toThrow('Invalid WebAuthn transport');
  });
});
