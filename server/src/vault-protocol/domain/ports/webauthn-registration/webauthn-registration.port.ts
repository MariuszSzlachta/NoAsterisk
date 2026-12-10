import type {
  WebauthnRegistrationCredential,
  WebauthnRegistrationOptions,
  WebauthnRegistrationOptionsInput,
  WebauthnRegistrationVerificationResult,
} from '@vault-protocol/domain/ports/webauthn-registration/types';

export interface WebauthnRegistrationPort {
  createOptions(
    input: WebauthnRegistrationOptionsInput,
  ): Promise<WebauthnRegistrationOptions>;
  verifyRegistration(
    credential: WebauthnRegistrationCredential,
    expectedChallenge: string,
    expectedOrigin: string,
    expectedRpId: string,
  ): Promise<WebauthnRegistrationVerificationResult>;
}
