import { describe, expect, it } from 'vitest';

import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

describe('persistenceSyncMetadataState', () => {
  it('selects a namespace and hydrates that namespace cache', () => {
    localStorage.setItem(
      'budget-sync-metadata:state-unit',
      JSON.stringify({ observedRevision: 4, isDirty: true }),
    );

    persistenceSyncMetadataState.selectNamespace('state-unit');

    expect(persistenceSyncMetadataState.getNamespace()).toBe('state-unit');
    expect(persistenceSyncMetadataState.getMetadata()).toMatchObject({
      observedRevision: 4,
      isDirty: true,
    });
  });
});
