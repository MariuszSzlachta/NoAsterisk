export interface WebauthnRegistrationOptionsInput {
  readonly rpName: string;
  readonly rpId: string;
  readonly userName: string;
  readonly userDisplayName: string;
  readonly userId: Uint8Array<ArrayBuffer>;
  /** Base64url-encoded challenge persisted by the challenge store. */
  readonly challenge: string;
  readonly excludeCredentials: ReadonlyArray<{
    readonly id: string;
    readonly transports: ReadonlyArray<string>;
  }>;
}

export interface WebauthnRegistrationOptions {
  readonly rp: { readonly id?: string; readonly name: string };
  readonly user: {
    readonly id: string;
    readonly name: string;
    readonly displayName: string;
  };
  readonly challenge: string;
  readonly pubKeyCredParams: ReadonlyArray<{
    readonly type: 'public-key';
    readonly alg: number;
  }>;
  readonly timeout?: number;
  readonly excludeCredentials?: ReadonlyArray<{
    readonly id: string;
    readonly type: 'public-key';
    readonly transports?: ReadonlyArray<string>;
  }>;
  readonly authenticatorSelection?: {
    readonly authenticatorAttachment?: 'platform' | 'cross-platform';
    readonly residentKey?: 'discouraged' | 'preferred' | 'required';
    readonly requireResidentKey?: boolean;
    readonly userVerification?: 'required' | 'preferred' | 'discouraged';
  };
  readonly attestation?: 'none' | 'indirect' | 'direct' | 'enterprise';
  readonly extensions?: { readonly prf: Readonly<Record<string, never>> };
}

export interface WebauthnRegistrationCredential {
  readonly id: string;
  readonly rawId: string;
  readonly type: 'public-key';
  readonly response: {
    readonly clientDataJSON: string;
    readonly attestationObject: string;
  };
  /** The presentation layer strips all browser extension results before verification. */
  readonly clientExtensionResults?: Readonly<Record<string, never>>;
}

export interface WebauthnRegistrationInfo {
  readonly credential: {
    readonly id: string;
    readonly publicKey: Uint8Array<ArrayBuffer>;
    readonly counter: number;
    readonly transports?: ReadonlyArray<string>;
  };
  readonly origin: string;
  readonly rpID: string;
  readonly userVerified: boolean;
  readonly credentialDeviceType?: 'singleDevice' | 'multiDevice';
  readonly credentialBackedUp?: boolean;
}

export interface WebauthnRegistrationVerificationResult {
  readonly verified: boolean;
  readonly registrationInfo?: WebauthnRegistrationInfo;
}
