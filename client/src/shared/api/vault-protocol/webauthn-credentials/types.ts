export interface RegistrationContext {
  readonly vaultId: string;
  readonly deviceId: string;
}

export interface RegistrationOptionsResponse {
  readonly challenge: string;
  readonly rp: { readonly name: string; readonly id: string };
  readonly user: {
    readonly id: string;
    readonly name: string;
    readonly displayName: string;
  };
  readonly pubKeyCredParams: ReadonlyArray<{
    readonly alg: number;
    readonly type: 'public-key';
  }>;
  readonly timeout?: number;
  readonly attestation?: 'none' | 'direct' | 'enterprise';
  readonly authenticatorSelection?: AuthenticatorSelectionCriteria;
  readonly excludeCredentials?: ReadonlyArray<{
    readonly id: string;
    readonly transports?: ReadonlyArray<string>;
  }>;
}
