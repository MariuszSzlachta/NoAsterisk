export interface RotateVaultInput {
  readonly vaultId: string;
  readonly deviceId: string;
  readonly currentKeyId: string;
  readonly nextKeyId: string;
  readonly envelopePurpose: 'device-wrap' | 'passkey-wrap';
  readonly envelope: string;
  readonly passkeyEnvelope?: string;
  readonly idempotencyKey: string;
}

export interface RotateVaultResponse {
  readonly status: 'rotated';
  readonly keyId: string;
  readonly revokedDeviceCount: number;
}
