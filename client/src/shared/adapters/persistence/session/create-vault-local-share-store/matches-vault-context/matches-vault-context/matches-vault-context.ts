import type { VaultV2Metadata } from '#shared/adapters/persistence/dexie/vault-v2-database/types';
import type { VaultContext } from '#shared/adapters/persistence/session/create-vault-local-share-store/matches-vault-context/matches-vault-context/types';

export const matchesVaultContext = (
  metadata: VaultV2Metadata | undefined,
  context: VaultContext,
  allowPendingRotation: boolean,
): boolean => {
  const contextMatchesPendingRotation =
    allowPendingRotation &&
    metadata?.pendingRotation?.currentKeyId === context.keyId &&
    metadata.keyId === metadata.pendingRotation.nextKeyId;
  return (
    metadata !== undefined &&
    metadata.accountId === context.accountId &&
    metadata.workspaceId === context.workspaceId &&
    metadata.vaultId === context.vaultId &&
    (metadata.keyId === context.keyId || contextMatchesPendingRotation) &&
    metadata.deviceId === context.deviceId
  );
};
