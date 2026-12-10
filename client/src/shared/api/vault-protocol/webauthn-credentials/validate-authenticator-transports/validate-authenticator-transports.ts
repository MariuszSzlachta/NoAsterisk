import { isAuthenticatorTransport } from '#shared/api/vault-protocol/webauthn-credentials/is-authenticator-transport';

export const validateAuthenticatorTransports = (
  transports: ReadonlyArray<string>,
): ReadonlyArray<AuthenticatorTransport> => {
  if (!transports.every(isAuthenticatorTransport)) {
    throw new Error('Invalid WebAuthn transport');
  }

  return [...transports];
};
