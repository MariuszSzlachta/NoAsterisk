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
      readonly deviceId: string;
      readonly vaultId: string;
      readonly keyId: string;
      readonly status: string;
      readonly createdAt: string;
      readonly lastSeenAt: string;
      readonly signingPublicKey?: string;
      readonly revokedAt?: string;
    }>
  >;
}

export interface SubjectReadScope {
  readonly userId: string;
  readonly workspaceId: string;
  readonly cutoff: Date;
}
