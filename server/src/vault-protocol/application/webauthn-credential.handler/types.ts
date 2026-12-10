import type { WebauthnRegistrationPort } from '@vault-protocol/domain/ports/webauthn-registration.port';

export interface CredentialContext {
  readonly vaultId: string;
  readonly deviceId: string;
}

export interface RegistrationRequest extends CredentialContext {
  readonly challenge: string;
  readonly credential: Parameters<
    WebauthnRegistrationPort['verifyRegistration']
  >[0];
}

export interface AssertionRequest extends CredentialContext {
  readonly challenge: string;
  readonly assertion: {
    readonly id: string;
    readonly rawId: string;
    readonly type: 'public-key';
    readonly response: {
      readonly clientDataJSON: string;
      readonly authenticatorData: string;
      readonly signature: string;
      readonly userHandle?: string;
    };
  };
}
