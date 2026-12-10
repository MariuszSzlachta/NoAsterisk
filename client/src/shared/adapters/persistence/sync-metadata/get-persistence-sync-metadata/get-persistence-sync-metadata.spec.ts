import { describe, expect, it } from 'vitest';

import { getPersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/get-persistence-sync-metadata';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import type { PersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/types';

describe('getPersistenceSyncMetadata', () => {
  it('returns the current cached metadata snapshot', () => {
    const metadata: PersistenceSyncMetadata = {
      observedRevision: 2,
      lastSuccessfulSyncRevision: undefined,
      lastSuccessfulSyncAt: undefined,
      isDirty: true,
      mutationVersion: 1,
    };
    persistenceSyncMetadataState.setMetadata(metadata);

    expect(getPersistenceSyncMetadata()).toBe(metadata);
  });
});
