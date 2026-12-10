import { isPublicP256Jwk } from '@vault-protocol/infrastructure/is-public-p256-jwk';

describe('isPublicP256Jwk', () => {
  it('accepts a public P-256 key', () => {
    expect(isPublicP256Jwk({ kty: 'EC', crv: 'P-256', x: 'x', y: 'y' })).toBe(
      true,
    );
  });

  it('rejects non-P-256 and private keys', () => {
    expect(isPublicP256Jwk({ kty: 'EC', crv: 'P-384', x: 'x', y: 'y' })).toBe(
      false,
    );
    expect(
      isPublicP256Jwk({
        kty: 'EC',
        crv: 'P-256',
        x: 'x',
        y: 'y',
        d: 'private-coordinate',
      }),
    ).toBe(false);
    expect(isPublicP256Jwk(undefined)).toBe(false);
  });
});
