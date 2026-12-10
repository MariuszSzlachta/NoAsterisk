export interface BootstrapKeyset {
  readonly vaultId: string;
  readonly keyId: string;
  readonly recoveryPublicKey: string | null;
}

export interface BootstrapEnvelope {
  readonly purpose: string;
  readonly envelope: string;
}

export interface EnrollmentRequiredVaultBootstrapInput {
  readonly deviceId: string;
  readonly vaultId: string;
  readonly keyId?: string;
  readonly recoveryPublicKey?: string | null;
}

export interface AvailableVaultBootstrapInput {
  readonly deviceId: string;
  readonly keyset: BootstrapKeyset;
  readonly securityProfile: 'standard' | 'high-security';
  readonly envelopes: ReadonlyArray<BootstrapEnvelope>;
}
