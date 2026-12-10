import { getWebauthnOrigin } from '@vault-protocol/application/get-webauthn-origin/get-webauthn-origin';

describe('getWebauthnOrigin', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses the configured CORS origin', () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      CORS_ORIGIN: 'https://budget.example',
    });

    expect(getWebauthnOrigin()).toBe('https://budget.example');
  });

  it('uses the local origin when CORS_ORIGIN is absent', () => {
    jest.replaceProperty(
      process,
      'env',
      Object.fromEntries(
        Object.entries(process.env).filter(([key]) => key !== 'CORS_ORIGIN'),
      ),
    );

    expect(getWebauthnOrigin()).toBe('http://localhost:5173');
  });
});
