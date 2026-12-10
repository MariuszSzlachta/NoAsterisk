import { describe, expect, it } from 'vitest';

import { isP256PublicJwk } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-p256-public-jwk';

const PUBLIC_JWK: JsonWebKey = {
  kty: 'EC',
  crv: 'P-256',
  x: 'public-x-coordinate',
  y: 'public-y-coordinate',
};

describe('isP256PublicJwk', () => {
  it('accepts a public P-256 JWK without private key material', () => {
    expect(isP256PublicJwk(PUBLIC_JWK)).toBe(true);
  });
});
