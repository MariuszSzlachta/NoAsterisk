import { getWebauthnRpId } from '@vault-protocol/application/get-webauthn-rp-id/get-webauthn-rp-id';

describe('getWebauthnRpId', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses the configured relying party id', () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      WEBAUTHN_RP_ID: 'passkeys.example',
    });

    expect(getWebauthnRpId()).toBe('passkeys.example');
  });

  it('uses the origin hostname when no relying party id is configured', () => {
    jest.replaceProperty(
      process,
      'env',
      Object.fromEntries(
        Object.entries(process.env)
          .filter(([key]) => key !== 'WEBAUTHN_RP_ID')
          .map(([key, value]) => [
            key,
            key === 'CORS_ORIGIN' ? 'https://budget.example:8443' : value,
          ]),
      ),
    );

    expect(getWebauthnRpId()).toBe('budget.example');
  });
});
