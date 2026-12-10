import { isValidSyncEnvelopeHash } from '#shared/adapters/persistence/sync-metadata/is-valid-envelope-hash';
import { isValidSyncRevision } from '#shared/adapters/persistence/sync-metadata/is-valid-revision';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import { writeSyncMetadata } from '#shared/adapters/persistence/sync-metadata/write-metadata';

export const markPersistenceSyncMetadataSynced = (
  revision: number,
  syncedAt: string,
  envelopeHash?: string,
  coveredMutationVersion?: number,
): void => {
  if (
    !isValidSyncRevision(revision) ||
    (envelopeHash !== undefined && !isValidSyncEnvelopeHash(envelopeHash))
  ) {
    return;
  }

  const cachedMetadata = persistenceSyncMetadataState.getMetadata();
  if (
    cachedMetadata.observedRevision !== undefined &&
    revision < cachedMetadata.observedRevision
  ) {
    return;
  }

  if (
    cachedMetadata.observedRevision === revision &&
    cachedMetadata.highWaterEnvelopeHash !== undefined &&
    envelopeHash !== undefined &&
    cachedMetadata.highWaterEnvelopeHash !== envelopeHash
  ) {
    return;
  }

  if (
    envelopeHash === undefined &&
    cachedMetadata.observedRevision !== undefined &&
    revision > cachedMetadata.observedRevision
  ) {
    return;
  }

  const hasUncoveredMutations =
    coveredMutationVersion !== undefined &&
    cachedMetadata.mutationVersion !== coveredMutationVersion;
  const highWaterEnvelopeHash =
    envelopeHash ?? cachedMetadata.highWaterEnvelopeHash;
  writeSyncMetadata({
    observedRevision: revision,
    lastSuccessfulSyncRevision: revision,
    lastSuccessfulSyncAt: syncedAt,
    isDirty: hasUncoveredMutations,
    mutationVersion: cachedMetadata.mutationVersion,
    ...(highWaterEnvelopeHash === undefined ? {} : { highWaterEnvelopeHash }),
  });
};
