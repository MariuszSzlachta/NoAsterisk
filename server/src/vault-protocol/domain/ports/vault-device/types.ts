export interface VaultDeviceSummary {
  readonly deviceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly status: string;
  readonly createdAt: string;
  readonly lastSeenAt: string;
  readonly signingPublicKey?: string;
  readonly revokedAt?: string;
}
