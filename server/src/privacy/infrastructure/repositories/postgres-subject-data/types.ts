export interface SubjectAccount {
  readonly id: string;
  readonly workspaceId: string;
  readonly email: string;
  readonly role: string;
  readonly createdAt: Date;
  readonly displayName?: string;
  readonly preferences: Readonly<{
    currency: string;
    dateFormat: string;
    language: string;
    theme: string;
    homePage: string;
  }>;
  readonly termsVersion?: string;
  readonly privacyPolicyVersion?: string;
  readonly consentAt?: Date;
}

export interface SubjectAccountReader {
  findById(id: string): Promise<SubjectAccount | undefined>;
}

export interface SubjectDeviceReader {
  list(
    id: string,
    workspaceId: string,
  ): Promise<
    ReadonlyArray<{
      deviceId: string;
      vaultId: string;
      keyId: string;
      status: string;
      createdAt: string;
      lastSeenAt: string;
      signingPublicKey?: string;
      revokedAt?: string;
    }>
  >;
}

export interface SubjectReadScope {
  readonly userId: string;
  readonly workspaceId: string;
  readonly cutoff: Date;
}
