import { getPasskeyLoginConfiguration } from '@vault-protocol/application/passkey-login-configuration';

describe('getPasskeyLoginConfiguration', () => {
  it('uses the configured origin and relying party identifier', () => {
    const configuration = getPasskeyLoginConfiguration({
      CORS_ORIGIN: 'https://app.example.test',
      WEBAUTHN_RP_ID: 'login.example.test',
    });

    expect(configuration.deviceId).toBe('auth-passkey-login');
    expect(configuration.getOrigin()).toBe('https://app.example.test');
    expect(configuration.getRpId()).toBe('login.example.test');
  });

  it('derives the relying party identifier from the default origin', () => {
    const configuration = getPasskeyLoginConfiguration({});
    expect(configuration.deviceId).toBe('auth-passkey-login');
    expect(configuration.getOrigin()).toBe('http://localhost:5173');
    expect(configuration.getRpId()).toBe('localhost');
  });
});
