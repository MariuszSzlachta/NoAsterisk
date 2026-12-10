import { describe, expect, it } from 'vitest';

import { resetPersistenceSyncMetadataForRotation } from '#shared/adapters/persistence/sync-metadata/reset-persistence-for-rotation';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

describe('resetPersistenceSyncMetadataForRotation', () => {
  it('clears checkpoints and increments the mutation version while marking dirty', () => {
    persistenceSyncMetadataState.selectNamespace('rotation-unit');
    persistenceSyncMetadataState.setMetadata({
      observedRevision: 5,
      lastSuccessfulSyncRevision: 5,
      lastSuccessfulSyncAt: 'synced',
      highWaterEnvelopeHash: 'hash',
      isDirty: false,
      mutationVersion: 9,
    });

    resetPersistenceSyncMetadataForRotation();

    expect(persistenceSyncMetadataState.getMetadata()).toEqual({
      observedRevision: undefined,
      lastSuccessfulSyncRevision: undefined,
      lastSuccessfulSyncAt: undefined,
      isDirty: true,
      mutationVersion: 10,
    });
  });
});
