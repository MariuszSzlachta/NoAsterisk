import type { PublicJwkInput } from '#shared/adapters/vault-protocol/device-signing-key/types';

export const isP256PublicJwk = (value: PublicJwkInput): value is JsonWebKey => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const record = Object.fromEntries(Object.entries(value));
  return (
    record.kty === 'EC' &&
    record.crv === 'P-256' &&
    typeof record.x === 'string' &&
    typeof record.y === 'string' &&
    !('d' in record)
  );
};
