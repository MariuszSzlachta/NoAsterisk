export interface PendingEnrollment {
  readonly userId: string;
  readonly workspaceId: string;
  readonly deviceId: string;
  readonly vaultId: string | undefined;
  readonly serverShare: Uint8Array;
  readonly expiresAt: number;
}

export interface DeviceState {
  readonly challenge?: string;
  readonly userId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
  readonly deviceEnvelope: string;
  readonly serverShare: Uint8Array;
  readonly signingPublicKey: string;
  readonly expiresAt: number;
  readonly status: 'pending' | 'active' | 'revoked';
}

export interface WorkspaceVaultState {
  readonly vaultId: string;
  readonly keyId: string;
}
