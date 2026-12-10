import type {
  SnapshotContext,
  SyncSnapshotState,
} from '#shared/adapters/vault-protocol/opaque-sync-snapshot/types';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

export const openSyncSnapshotEnvelope = async (
  envelope: object,
  context: Omit<SnapshotContext, 'deviceId'>,
  syncKey: CryptoKey,
  verifyKey: CryptoKey,
  state: SyncSnapshotState,
): Promise<string> => {
  await vaultProtocol.assertFreshSnapshot(
    envelope,
    state.revision,
    state.envelopeHash,
  );
  return vaultProtocol.decryptSnapshot(envelope, context, syncKey, verifyKey);
};
