import type { VaultDeviceSummary } from '@vault-protocol/domain/ports/vault-device';
import type { VaultDeviceRow } from '@vault-protocol/infrastructure/repositories/postgres-vault-device/map-device/types';

export const mapDevice = (row: VaultDeviceRow): VaultDeviceSummary => ({
  deviceId: row.deviceId,
  vaultId: row.vaultId,
  keyId: row.keyId,
  status: row.status,
  createdAt: row.createdAt.toISOString(),
  lastSeenAt: row.lastSeenAt.toISOString(),
  ...(row.signingPublicKey === null
    ? {}
    : { signingPublicKey: row.signingPublicKey }),
  ...(row.revokedAt === null ? {} : { revokedAt: row.revokedAt.toISOString() }),
});
