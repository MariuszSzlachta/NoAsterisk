import { passkeyPrf } from '#shared/adapters/webauthn/passkey-prf';
import { createPasskeyPrfSalt } from '#shared/adapters/webauthn/passkey-prf-salt';
import { decodeCredentialId } from '#shared/adapters/webauthn/vault-passkey-ceremony/decode-credential-id';
import type {
  VaultPasskeyContext,
  VaultPasskeyResult,
} from '#shared/adapters/webauthn/vault-passkey-ceremony/types';
import { webauthnChallenge } from '#shared/api/vault-protocol/webauthn-challenge';
import { webauthnCredentials } from '#shared/api/vault-protocol/webauthn-credentials';

export const runVaultPasskeyCeremony = async (
  context: VaultPasskeyContext,
  credentialId?: string,
): Promise<VaultPasskeyResult> => {
  const challenge = await webauthnChallenge.createAuthenticationChallengeRecord(
    context.vaultId,
    context.deviceId,
  );
  const passkey = await passkeyPrf.run({
    challenge: challenge.bytes,
    salt: await createPasskeyPrfSalt({
      accountId: context.accountId,
      workspaceId: context.workspaceId,
      vaultId: context.vaultId,
      deviceId: context.deviceId,
    }),
    ...(credentialId === undefined
      ? {}
      : { credentialIds: [decodeCredentialId(credentialId)] }),
    requirePrf: true,
  });
  if (passkey.prfKey === undefined) {
    throw new Error('Passkey PRF is not supported by this credential');
  }

  await webauthnCredentials.verifyAuthentication({
    vaultId: context.vaultId,
    deviceId: context.deviceId,
    challenge: challenge.encoded,
    assertion: passkey.assertion,
  });
  return { ...passkey, prfKey: passkey.prfKey };
};
