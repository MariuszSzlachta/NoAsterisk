import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';
import { parseVaultEnvelope } from '#shared/adapters/vault-protocol/current-high-security/parse-vault-envelope';
import { highSecurity } from '#shared/adapters/vault-protocol/high-security';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';
import { isJsonObject } from '#shared/lib/is-json-object';

export const disableCurrentHighSecurity = async (
  recoveryCode: string,
): Promise<void> => {
  const material = encryptedPersistence.requireVaultSyncMaterial();
  const generation = encryptedPersistence.getGeneration();
  const assertCurrent = (): void => {
    assertVaultSessionCurrent(
      encryptedPersistence,
      generation,
      material.context,
    );
  };
  const bootstrap = await vaultBootstrap.get();
  assertCurrent();
  if (
    bootstrap.status !== 'available' ||
    bootstrap.deviceId !== material.context.deviceId ||
    bootstrap.vaultId !== material.context.vaultId ||
    bootstrap.keyId !== material.context.keyId ||
    bootstrap.passkeyEnvelope === undefined
  ) {
    throw new Error('High-security envelope is unavailable');
  }

  const context = {
    ...material.context,
    vaultId: bootstrap.vaultId,
    keyId: bootstrap.keyId,
  };
  assertCurrent();
  const parsedPasskeyEnvelope = parseVaultEnvelope(bootstrap.passkeyEnvelope);
  const envelopeHeader = parsedPasskeyEnvelope['header'];
  const credentialId =
    isJsonObject(envelopeHeader) &&
    typeof envelopeHeader['credentialId'] === 'string'
      ? envelopeHeader['credentialId']
      : undefined;
  const passkey = await vaultPasskeyCeremony.run(context, credentialId);
  assertCurrent();
  const serverShare = await issueServerShare(context.deviceId);
  try {
    assertCurrent();
    await highSecurity.disable({
      context: { ...context, credentialId: passkey.credentialId },
      serverShare,
      passkeyEnvelope: parsedPasskeyEnvelope,
      prfKey: passkey.prfKey,
      recoveryCode,
      assertCurrent,
    });
  } finally {
    serverShare.fill(0);
  }
};
