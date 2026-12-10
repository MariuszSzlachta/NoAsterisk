import { assertPublicKeyCredential } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/assert-public-key-credential';
import { encodeWebauthnBytes } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/encode';
import type { RegistrationDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/types';

export const serializeRegistration = (
  credential: Credential | null,
): RegistrationDto => {
  const publicKeyCredential = assertPublicKeyCredential(credential);
  if (
    !(publicKeyCredential.response instanceof AuthenticatorAttestationResponse)
  ) {
    throw new Error('Invalid WebAuthn registration response');
  }

  const response = publicKeyCredential.response;
  return {
    id: publicKeyCredential.id,
    rawId: encodeWebauthnBytes(publicKeyCredential.rawId),
    type: 'public-key',
    response: {
      clientDataJSON: encodeWebauthnBytes(response.clientDataJSON),
      attestationObject: encodeWebauthnBytes(response.attestationObject),
    },
  };
};
