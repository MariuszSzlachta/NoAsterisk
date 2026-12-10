import { mapRemoteSnapshotToEnvelope } from '#features/user-settings/api/synchronize-vault/map-remote-snapshot-to-envelope';
import type {
  RemoteVaultSnapshot,
  VaultSyncHighWater,
} from '#features/user-settings/api/synchronize-vault/types';
import type { encryptedPersistence } from '#shared/adapters/persistence';
import { assertSnapshotBinding } from '#shared/adapters/vault-protocol/assert-snapshot-binding';
import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { opaqueSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const openRemoteVaultSnapshot = async (
  snapshot: RemoteVaultSnapshot,
  material: ReturnType<typeof encryptedPersistence.requireVaultSyncMaterial>,
  metadata: VaultSyncHighWater,
  assertCurrent: () => void,
): Promise<string> => {
  assertCurrent();
  const envelope = mapRemoteSnapshotToEnvelope(snapshot);
  await assertSnapshotBinding(envelope, snapshot);
  assertCurrent();
  const signingPublicKey = parseJsonValue(snapshot.signingPublicKey);
  const senderKey = await deviceSigningKey.importPublicJwk(signingPublicKey);
  assertCurrent();
  const plaintext = await opaqueSyncSnapshot.openEnvelope(
    envelope,
    material.context,
    material.syncKey,
    senderKey,
    {
      revision: metadata.observedRevision ?? 0,
      envelopeHash: metadata.highWaterEnvelopeHash,
    },
  );
  assertCurrent();
  return plaintext;
};
