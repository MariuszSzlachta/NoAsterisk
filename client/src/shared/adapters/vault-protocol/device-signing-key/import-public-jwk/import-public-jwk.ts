import { isP256PublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/is-p256-public-jwk';
import type { PublicJwkInput } from '#shared/adapters/vault-protocol/device-signing-key/types';

export const importPublicJwk = async (
  value: PublicJwkInput,
): Promise<CryptoKey> => {
  if (!isP256PublicJwk(value)) {
    throw new Error('Invalid device signing key');
  }

  return crypto.subtle.importKey(
    'jwk',
    value,
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['verify'],
  );
};
