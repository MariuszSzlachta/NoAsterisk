import type { PasskeyMaterial } from '#app/routing/useVaultUnlock/resolve-passkey-material/types';
import { vaultUnlockPolicy } from '#app/routing/useVaultUnlock/vault-unlock-policy';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import type { AvailableVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/types';

interface VaultContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
}

export const resolvePasskeyMaterial = async (
  context: VaultContext,
  bootstrap: AvailableVaultBootstrapMetadata,
  isHighSecurity: boolean,
  assertCurrent: () => void,
): Promise<PasskeyMaterial> => {
  const handoff =
    bootstrap.passkeyEnvelope === undefined
      ? undefined
      : passkeyUnlockHandoff.consume(context);

  if (handoff !== undefined) {
    if (isHighSecurity && handoff.prfKey === undefined) {
      throw new Error('Passkey PRF is required');
    }

    return {
      prfKey: handoff.prfKey,
      credentialId: handoff.credentialId,
    };
  }

  if (
    bootstrap.passkeyEnvelope === undefined ||
    (!isHighSecurity && bootstrap.deviceEnvelope !== undefined)
  ) {
    return { prfKey: undefined, credentialId: undefined };
  }

  try {
    const passkeyResult = await vaultPasskeyCeremony.run(context);
    assertCurrent();
    return {
      prfKey: passkeyResult.prfKey,
      credentialId: passkeyResult.credentialId,
    };
  } catch (error) {
    if (!vaultUnlockPolicy.canFallbackToDeviceEnvelope(bootstrap)) {
      throw error;
    }

    return { prfKey: undefined, credentialId: undefined };
  }
};
