import { API_CONTRACT } from '#features/auth/api/constants';
import { decodePasskeyChallenge } from '#features/auth/api/passkey-login/decode-passkey-challenge';
import { isAuthenticationOptions } from '#features/auth/api/passkey-login/is-authentication-options';
import { canonicalizeEmail } from '#features/auth/model/canonicalize-email';
import { parseAuthResponse } from '#features/auth/model/parse-auth-response';
import type { AuthResponse } from '#features/auth/model/types/auth-response';
import { encryptedPersistence } from '#shared/adapters/persistence';
import { allowlistedWebauthnDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto';
import { passkeyPrf } from '#shared/adapters/webauthn/passkey-prf';
import { createPasskeyPrfSalt } from '#shared/adapters/webauthn/passkey-prf-salt';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import { apiClient } from '#shared/api';
import { authTokens } from '#shared/api/auth-tokens';
import { vaultDeviceId } from '#shared/api/vault-protocol/device-id';

export const runPasskeyLogin = async (email: string): Promise<AuthResponse> => {
  const browserNavigator: { readonly credentials?: CredentialsContainer } =
    navigator;
  const credentials = browserNavigator.credentials;
  if (typeof credentials?.get !== 'function') {
    throw new Error('Passkey login is unavailable');
  }

  passkeyUnlockHandoff.clear();
  const normalizedEmail = canonicalizeEmail(email);
  const optionsResponse = await apiClient.post(
    API_CONTRACT.API_PATHS.PASSKEY_OPTIONS,
    { email: normalizedEmail, deviceId: vaultDeviceId.get() },
    { skipAuth: true },
  );
  if (!isAuthenticationOptions(optionsResponse)) {
    throw new Error('Invalid passkey options');
  }

  const challenge = decodePasskeyChallenge(optionsResponse.challenge);
  if (challenge.byteLength !== 32) {
    throw new Error('Invalid passkey challenge');
  }

  const allowCredentials = optionsResponse.allowCredentials?.map((item) => ({
    id: decodePasskeyChallenge(item.id),
    type: item.type,
    transports:
      item.transports === undefined ? undefined : [...item.transports],
  }));
  const prfResult =
    optionsResponse.vaultContext === undefined
      ? undefined
      : await passkeyPrf.run({
          challenge: new Uint8Array(challenge),
          salt: await createPasskeyPrfSalt(optionsResponse.vaultContext),
          rpId: optionsResponse.rpId,
          credentialIds: allowCredentials?.map(
            (item) => new Uint8Array(item.id),
          ),
          requirePrf: false,
        });
  const assertion =
    prfResult?.assertion ??
    allowlistedWebauthnDto.serializeAssertion(
      await credentials.get({
        publicKey: {
          challenge,
          rpId: optionsResponse.rpId,
          timeout: optionsResponse.timeout,
          userVerification: optionsResponse.userVerification,
          allowCredentials,
        },
      }),
    );
  const response = await apiClient.post(
    API_CONTRACT.API_PATHS.PASSKEY_VERIFY,
    {
      email: normalizedEmail,
      challenge: optionsResponse.challenge,
      assertion,
    },
    { skipAuth: true },
  );
  const authResponse = parseAuthResponse(response);
  authTokens.setAccessToken(authResponse.accessToken);
  encryptedPersistence.setAccountContext(
    authResponse.user.id,
    authResponse.user.workspaceId,
  );
  if (
    prfResult !== undefined &&
    optionsResponse.vaultContext !== undefined &&
    optionsResponse.vaultContext.accountId === authResponse.user.id &&
    optionsResponse.vaultContext.workspaceId === authResponse.user.workspaceId
  ) {
    passkeyUnlockHandoff.set({
      context: optionsResponse.vaultContext,
      credentialId: prfResult.credentialId,
      prfKey: prfResult.prfKey,
    });
  }

  return authResponse;
};
