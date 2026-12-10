import { INITIAL_METADATA } from '#shared/adapters/persistence/sync-metadata/constants/initial-metadata';
import { getSyncMetadataStorageKey } from '#shared/adapters/persistence/sync-metadata/get-storage-key';
import { isValidSyncEnvelopeHash } from '#shared/adapters/persistence/sync-metadata/is-valid-envelope-hash';
import { isValidSyncRevision } from '#shared/adapters/persistence/sync-metadata/is-valid-revision';
import type { PersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const readSyncMetadata = (
  namespace: string,
): PersistenceSyncMetadata => {
  if (typeof localStorage === 'undefined') {
    return INITIAL_METADATA;
  }

  try {
    const parsed = parseJsonValue(
      localStorage.getItem(getSyncMetadataStorageKey(namespace)) ?? 'null',
    );
    if (!isJsonObject(parsed)) {
      return INITIAL_METADATA;
    }

    const {
      observedRevision,
      lastSuccessfulSyncRevision,
      lastSuccessfulSyncAt,
      isDirty,
      highWaterEnvelopeHash,
    } = parsed;
    const safeObservedRevision = isValidSyncRevision(observedRevision)
      ? observedRevision
      : undefined;
    const safeLastSuccessfulSyncRevision =
      isValidSyncRevision(lastSuccessfulSyncRevision) &&
      safeObservedRevision !== undefined &&
      lastSuccessfulSyncRevision <= safeObservedRevision
        ? lastSuccessfulSyncRevision
        : undefined;
    return {
      observedRevision: safeObservedRevision,
      lastSuccessfulSyncRevision: safeLastSuccessfulSyncRevision,
      lastSuccessfulSyncAt:
        safeLastSuccessfulSyncRevision !== undefined &&
        typeof lastSuccessfulSyncAt === 'string'
          ? lastSuccessfulSyncAt
          : undefined,
      isDirty: isDirty === true,
      mutationVersion:
        typeof parsed.mutationVersion === 'number' &&
        Number.isSafeInteger(parsed.mutationVersion) &&
        parsed.mutationVersion >= 0
          ? parsed.mutationVersion
          : 0,
      ...(isValidSyncEnvelopeHash(highWaterEnvelopeHash)
        ? { highWaterEnvelopeHash }
        : {}),
    };
  } catch {
    return INITIAL_METADATA;
  }
};
