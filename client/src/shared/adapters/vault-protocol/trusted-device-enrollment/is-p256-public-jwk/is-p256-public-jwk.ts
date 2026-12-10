import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const isP256PublicJwk = (value: object): value is JsonWebKey => {
  if (!vaultProtocolUtils.isRecord(value)) {
    return false;
  }

  const record = value;
  return (
    record.kty === 'EC' &&
    record.crv === 'P-256' &&
    typeof record.x === 'string' &&
    typeof record.y === 'string' &&
    !('d' in record)
  );
};
