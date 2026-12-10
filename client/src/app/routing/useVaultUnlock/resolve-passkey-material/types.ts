export interface PasskeyMaterial {
  readonly prfKey: CryptoKey | undefined;
  readonly credentialId: string | undefined;
}
