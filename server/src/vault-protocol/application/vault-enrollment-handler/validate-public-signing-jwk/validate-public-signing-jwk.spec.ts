import { isPublicSigningJwk } from '@vault-protocol/application/vault-enrollment-handler/validate-public-signing-jwk';

describe('isPublicSigningJwk', () => {
  it('accepts a public P-256 signing key', () => {
    expect(
      isPublicSigningJwk({
        kty: 'EC',
        crv: 'P-256',
        x: 'x',
        y: 'y',
      }),
    ).toBe(true);
  });

  it('rejects private keys and non-object values', () => {
    expect(
      isPublicSigningJwk({
        kty: 'EC',
        crv: 'P-256',
        x: 'x',
        y: 'y',
        d: 'private',
      }),
    ).toBe(false);
    expect(isPublicSigningJwk(null)).toBe(false);
    expect(isPublicSigningJwk(undefined)).toBe(false);
  });
});
