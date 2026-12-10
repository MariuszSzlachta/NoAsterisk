export interface WebauthnAuthenticationOptionsInput {
  readonly rpId: string;
  /** Base64url-encoded challenge persisted by the challenge store. */
  readonly challenge?: string;
}

export interface WebauthnAuthenticationOptions {
  readonly challenge: string;
  readonly timeout?: number;
  readonly rpId?: string;
  readonly allowCredentials?: ReadonlyArray<{
    readonly id: string;
    readonly type: 'public-key';
    readonly transports?: ReadonlyArray<string>;
  }>;
  readonly userVerification?: 'required' | 'preferred' | 'discouraged';
}
