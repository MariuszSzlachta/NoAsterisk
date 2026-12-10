import { webauthnCredentials } from '@shared/infrastructure/database/schema';
import { decodeWebauthnPublicKey } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/decode-webauthn-public-key/decode-webauthn-public-key';
import { isCredentialDeviceType } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/is-credential-device-type/is-credential-device-type';
import type { StoredWebauthnCredential } from '@vault-protocol/domain/ports/webauthn-credential.repository';

export const mapWebauthnCredential = (
  row: typeof webauthnCredentials.$inferSelect,
): StoredWebauthnCredential => ({
  id: row.id,
  userId: row.userId,
  credentialId: row.credentialId,
  publicKey: decodeWebauthnPublicKey(row.publicKey),
  counter: Number(row.counter),
  transports:
    row.transports === null ? [] : row.transports.split(',').filter(Boolean),
  supportsPrf: row.supportsPrf === 1,
  ...(isCredentialDeviceType(row.credentialDeviceType)
    ? { credentialDeviceType: row.credentialDeviceType }
    : {}),
  credentialBackedUp: row.credentialBackedUp === 1,
  ...(row.revokedAt === null ? {} : { revokedAt: row.revokedAt }),
});
