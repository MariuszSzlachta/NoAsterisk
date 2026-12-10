import { describe, expect, it } from 'vitest';

import { persistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/sync-metadata';

describe('persistenceSyncMetadata', () => {
  it('exposes the public sync metadata service operations', () => {
    expect(Object.keys(persistenceSyncMetadata)).toEqual([
      'setNamespace',
      'get',
      'subscribe',
      'markDirty',
      'markSynced',
      'rememberRevision',
      'resetForRotation',
    ]);
  });
});
