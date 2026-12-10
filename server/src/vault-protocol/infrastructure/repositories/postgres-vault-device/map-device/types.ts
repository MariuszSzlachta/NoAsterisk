export interface VaultDeviceRow {
  readonly deviceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly status: string;
  readonly createdAt: Date;
  readonly lastSeenAt: Date;
  readonly signingPublicKey: string | null;
  readonly revokedAt: Date | null;
}
