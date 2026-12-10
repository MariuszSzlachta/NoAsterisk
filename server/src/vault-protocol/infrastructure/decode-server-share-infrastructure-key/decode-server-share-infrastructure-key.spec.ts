import { decodeServerShareInfrastructureKey } from '@vault-protocol/infrastructure/decode-server-share-infrastructure-key';

describe('decodeServerShareInfrastructureKey', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('decodes the configured 32-byte infrastructure key', () => {
    const key = Buffer.from(Array.from({ length: 32 }, (_, index) => index));
    jest.replaceProperty(process, 'env', {
      ...process.env,
      VAULT_INFRASTRUCTURE_KEY_BASE64: key.toString('base64'),
    });

    expect(decodeServerShareInfrastructureKey()).toEqual(key);
  });

  it('requires an infrastructure key configuration', () => {
    jest.replaceProperty(
      process,
      'env',
      Object.fromEntries(
        Object.entries(process.env).filter(
          ([name]) => name !== 'VAULT_INFRASTRUCTURE_KEY_BASE64',
        ),
      ),
    );

    expect(decodeServerShareInfrastructureKey).toThrow(
      'VAULT_INFRASTRUCTURE_KEY_BASE64 is required',
    );
  });
});
