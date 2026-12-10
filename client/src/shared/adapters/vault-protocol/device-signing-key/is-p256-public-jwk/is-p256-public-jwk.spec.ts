import { describe, expect, it } from 'vitest';

import { isP256PublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/is-p256-public-jwk';

const PUBLIC_JWK: JsonWebKey = {
  kty: 'EC',
  crv: 'P-256',
  x: 'public-x-coordinate',
  y: 'public-y-coordinate',
};

describe('isP256PublicJwk', () => {
  it('recognizes a public P-256 JWK', () => {
    expect(isP256PublicJwk(PUBLIC_JWK)).toBe(true);
  });
});
