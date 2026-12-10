import type {
  WebauthnAssertion,
  WebauthnStoredCredential,
  WebauthnVerificationResult,
} from '@vault-protocol/domain/ports/webauthn-verifier/types';

export interface WebauthnVerifierPort {
  verify(
    assertion: WebauthnAssertion,
    credential: WebauthnStoredCredential,
    expectedChallenge: string,
    expectedOrigin: string,
    expectedRpId: string,
  ): Promise<WebauthnVerificationResult>;
}
