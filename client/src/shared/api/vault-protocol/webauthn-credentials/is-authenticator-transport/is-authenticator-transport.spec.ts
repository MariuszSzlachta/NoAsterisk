import { describe, expect, it } from 'vitest';

import { isAuthenticatorTransport } from '#shared/api/vault-protocol/webauthn-credentials/is-authenticator-transport';

describe('isAuthenticatorTransport', () => {
  it.each(['ble', 'hybrid', 'internal', 'nfc', 'usb'])(
    'accepts the supported transport %s',
    (transport) => {
      expect(isAuthenticatorTransport(transport)).toBe(true);
    },
  );

  it('rejects unsupported transport values', () => {
    expect(isAuthenticatorTransport('serial')).toBe(false);
  });
});
