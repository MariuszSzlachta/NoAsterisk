import { createSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/create-snapshot';
import { openSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/open-snapshot';
import { openSyncSnapshotEnvelope } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/open-snapshot-envelope';

export const opaqueSyncSnapshot = Object.freeze({
  create: createSyncSnapshot,
  open: openSyncSnapshot,
  openEnvelope: openSyncSnapshotEnvelope,
});
