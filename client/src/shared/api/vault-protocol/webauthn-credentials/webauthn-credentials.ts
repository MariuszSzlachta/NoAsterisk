import { allowlistedWebauthnDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto';
import { apiClient } from '#shared/api';
import { authTokens } from '#shared/api/auth-tokens';
import { decodeWebauthnOption } from '#shared/api/vault-protocol/webauthn-credentials/decode-webauthn-option';
import { isRegistrationOptions } from '#shared/api/vault-protocol/webauthn-credentials/is-registration-options';
import type { RegistrationContext } from '#shared/api/vault-protocol/webauthn-credentials/types';
import { validateAuthenticatorTransports } from '#shared/api/vault-protocol/webauthn-credentials/validate-authenticator-transports';
import { isJsonObject } from '#shared/lib/is-json-object';

export const webauthnCredentials = Object.freeze({
  verifyAuthentication: async (input: {
    readonly vaultId: string;
    readonly deviceId: string;
    readonly challenge: string;
    readonly assertion: ReturnType<
      typeof allowlistedWebauthnDto.serializeAssertion
    >;
  }): Promise<void> => {
    const response = await apiClient.post(
      '/users/me/vault/webauthn/credentials/authentication/verify',
      input,
    );
    if (
      !isJsonObject(response) ||
      response.status !== 'verified' ||
      typeof response.accessToken !== 'string'
    ) {
      throw new Error('Invalid WebAuthn step-up response');
    }

    authTokens.setAccessToken(response.accessToken);
  },
  register: async (context: RegistrationContext): Promise<void> => {
    const optionsResponse = await apiClient.post(
      '/users/me/vault/webauthn/credentials/registration/options',
      context,
    );
    if (!isRegistrationOptions(optionsResponse)) {
      throw new Error('Invalid WebAuthn registration options');
    }

    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: decodeWebauthnOption(optionsResponse.challenge),
        rp: optionsResponse.rp,
        user: {
          id: decodeWebauthnOption(optionsResponse.user.id),
          name: optionsResponse.user.name,
          displayName: optionsResponse.user.displayName,
        },
        pubKeyCredParams: [...optionsResponse.pubKeyCredParams],
        timeout: optionsResponse.timeout,
        attestation: optionsResponse.attestation,
        authenticatorSelection: optionsResponse.authenticatorSelection,
        excludeCredentials: optionsResponse.excludeCredentials?.map((item) => ({
          id: decodeWebauthnOption(item.id),
          type: 'public-key',
          ...(item.transports === undefined
            ? {}
            : {
                transports: [
                  ...validateAuthenticatorTransports(item.transports),
                ],
              }),
        })),
        extensions: { prf: {} },
      },
    });
    const serialized = allowlistedWebauthnDto.serializeRegistration(credential);
    await apiClient.post(
      '/users/me/vault/webauthn/credentials/registration/verify',
      {
        ...context,
        challenge: optionsResponse.challenge,
        credential: serialized,
      },
    );
  },
});
