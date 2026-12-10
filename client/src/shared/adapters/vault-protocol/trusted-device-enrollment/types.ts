export interface EnrollmentContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly oldDeviceId: string;
  readonly newDeviceId: string;
}

export interface TrustedDeviceRequest extends EnrollmentContext {
  readonly formatVersion: 1;
  readonly kind: 'budgetflow/trusted-device-qr';
  readonly requestId: string;
  readonly newEphemeralPublicKey: JsonWebKey;
}

export interface TrustedDeviceResponse extends EnrollmentContext {
  readonly formatVersion: 1;
  readonly kind: 'budgetflow/trusted-device-qr';
  readonly requestId: string;
  readonly oldEphemeralPublicKey: JsonWebKey;
  readonly signingPublicKey: JsonWebKey;
  readonly nonce: string;
  readonly ciphertext: string;
  readonly signature: string;
}

export interface TrustedDeviceResponseHeader extends EnrollmentContext {
  readonly domain: 'budgetflow/trusted-device-qr/v1';
  readonly formatVersion: 1;
  readonly kind: 'budgetflow/trusted-device-qr';
  readonly requestId: string;
  readonly oldEphemeralPublicKey: JsonWebKey;
  readonly signingPublicKey: JsonWebKey;
  readonly nonce: string;
}

export interface RequestResult {
  readonly request: TrustedDeviceRequest;
  readonly privateKey: CryptoKey;
}
