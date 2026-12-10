import { apiClient } from '#shared/api';
import { decodeChallenge } from '#shared/api/vault-protocol/webauthn-challenge/decode-challenge';
import { isChallengeResponse } from '#shared/api/vault-protocol/webauthn-challenge/is-challenge-response';
import type { AuthenticationChallengeRecord } from '#shared/api/vault-protocol/webauthn-challenge/types';

export const webauthnChallenge = Object.freeze({
  createAuthenticationChallenge: async (
    vaultId: string,
    deviceId: string,
  ): Promise<Uint8Array<ArrayBuffer>> =>
    (
      await webauthnChallenge.createAuthenticationChallengeRecord(
        vaultId,
        deviceId,
      )
    ).bytes,
  createAuthenticationChallengeRecord: async (
    vaultId: string,
    deviceId: string,
  ): Promise<AuthenticationChallengeRecord> => {
    const response = await apiClient.post(
      '/users/me/vault/webauthn/challenge',
      {
        vaultId,
        deviceId,
        type: 'authentication',
      },
    );
    if (!isChallengeResponse(response)) {
      throw new Error('Invalid WebAuthn challenge');
    }

    return {
      encoded: response.challenge,
      bytes: decodeChallenge(response.challenge),
    };
  },
});
