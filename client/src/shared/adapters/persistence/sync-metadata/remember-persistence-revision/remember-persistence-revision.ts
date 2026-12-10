import { isValidSyncEnvelopeHash } from '#shared/adapters/persistence/sync-metadata/is-valid-envelope-hash';
import { isValidSyncRevision } from '#shared/adapters/persistence/sync-metadata/is-valid-revision';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import { writeSyncMetadata } from '#shared/adapters/persistence/sync-metadata/write-metadata';

export const rememberPersistenceSyncRevision = (
  revision: number,
  envelopeHash?: string,
): void => {
  if (
    !isValidSyncRevision(revision) ||
    (envelopeHash !== undefined && !isValidSyncEnvelopeHash(envelopeHash))
  ) {
    return;
  }

  const metadata = persistenceSyncMetadataState.getMetadata();
  writeSyncMetadata({
    ...metadata,
    observedRevision: revision,
    ...(envelopeHash === undefined
      ? {}
      : { highWaterEnvelopeHash: envelopeHash }),
  });
};
