import { pendingUploadState } from '#features/user-settings/api/synchronize-vault/pending-upload-state';
import type {
  PendingUpload,
  VaultSyncResult,
} from '#features/user-settings/api/synchronize-vault/types';
import { persistenceSyncMetadata } from '#shared/adapters/persistence';

export const acknowledgeUpload = (
  upload: PendingUpload,
  assertCurrent: () => void,
): VaultSyncResult => {
  assertCurrent();
  const { snapshot, mutationVersion } = upload;
  persistenceSyncMetadata.markSynced(
    snapshot.revision,
    snapshot.createdAt,
    snapshot.envelopeHash,
    mutationVersion,
  );
  pendingUploadState.clear();
  return { status: 'saved', snapshot };
};
