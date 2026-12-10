import { hydrateUnlockedVault } from '#app/routing/useVaultUnlock/hydrate-unlocked-vault';
import { resolvePasskeyMaterial } from '#app/routing/useVaultUnlock/resolve-passkey-material';
import { vaultUnlockPolicy } from '#app/routing/useVaultUnlock/vault-unlock-policy';
import { encryptedPersistence } from '#shared/adapters/persistence';
import { unlockCoordinator } from '#shared/adapters/vault-protocol/unlock-coordinator';
import { vaultRotation } from '#shared/adapters/vault-protocol/vault-rotation';
import type { AvailableVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/types';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';

type FlowGuard = () => void;

export const unlockFromBootstrap = async (
  accountId: string,
  workspaceId: string,
  bootstrap: AvailableVaultBootstrapMetadata,
  assertCurrent: FlowGuard,
): Promise<void> => {
  const context = {
    accountId,
    workspaceId,
    vaultId: bootstrap.vaultId,
    keyId: bootstrap.keyId,
    deviceId: bootstrap.deviceId,
  };
  const isHighSecurity = vaultUnlockPolicy.isHighSecurityBootstrap(bootstrap);
  const localShare = isHighSecurity
    ? undefined
    : await encryptedPersistence.readVaultLocalShare(context);
  assertCurrent();
  const serverShare = await issueServerShare(bootstrap.deviceId);
  try {
    assertCurrent();
    const { prfKey, credentialId } = await resolvePasskeyMaterial(
      context,
      bootstrap,
      isHighSecurity,
      assertCurrent,
    );

    if (
      prfKey === undefined &&
      (localShare === undefined || bootstrap.deviceEnvelope === undefined)
    ) {
      throw new Error('Recovery is required');
    }

    const envelopeValue =
      prfKey === undefined
        ? bootstrap.deviceEnvelope
        : bootstrap.passkeyEnvelope;
    if (envelopeValue === undefined) {
      throw new Error('Vault envelope is unavailable');
    }

    const parsedEnvelope = parseJsonValue(envelopeValue);
    if (!isJsonObject(parsedEnvelope)) {
      throw new Error('Vault envelope is invalid');
    }

    const unlocked = await unlockCoordinator.unlock({
      mode: isHighSecurity ? 'high-security' : 'standard',
      ...(localShare === undefined ? {} : { localShare }),
      serverShare,
      envelope: parsedEnvelope,
      context:
        credentialId === undefined ? context : { ...context, credentialId },
      ...(prfKey === undefined ? {} : { prfKey }),
    });
    try {
      assertCurrent();
      await encryptedPersistence.unlockWithVaultKeys(
        {
          ...unlocked,
          ...(localShare === undefined ? {} : { localShare }),
        },
        context,
        hydrateUnlockedVault,
      );
      assertCurrent();
    } finally {
      unlocked.vmk.fill(0);
    }
    try {
      await vaultRotation.resumePending();
      assertCurrent();
    } catch {
      // The encrypted journal remains retryable when fresh-auth commit is unavailable.
    }
  } finally {
    serverShare.fill(0);
  }
};
