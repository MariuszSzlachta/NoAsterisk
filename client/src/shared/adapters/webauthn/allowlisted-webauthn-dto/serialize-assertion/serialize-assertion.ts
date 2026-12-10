import { assertPublicKeyCredential } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/assert-public-key-credential';
import { encodeWebauthnBytes } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/encode';
import type { AssertionDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/types';

export const serializeAssertion = (
  credential: Credential | null,
): AssertionDto => {
  const publicKeyCredential = assertPublicKeyCredential(credential);
  if (
    !(publicKeyCredential.response instanceof AuthenticatorAssertionResponse)
  ) {
    throw new Error('Invalid WebAuthn assertion response');
  }

  const response = publicKeyCredential.response;
  const userHandle = response.userHandle;
  return {
    id: publicKeyCredential.id,
    rawId: encodeWebauthnBytes(publicKeyCredential.rawId),
    type: 'public-key',
    response: {
      clientDataJSON: encodeWebauthnBytes(response.clientDataJSON),
      authenticatorData: encodeWebauthnBytes(response.authenticatorData),
      signature: encodeWebauthnBytes(response.signature),
      ...(userHandle === null
        ? {}
        : { userHandle: encodeWebauthnBytes(userHandle) }),
    },
  };
};
