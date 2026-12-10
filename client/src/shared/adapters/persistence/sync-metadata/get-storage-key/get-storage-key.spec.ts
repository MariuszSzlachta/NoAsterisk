import { describe, expect, it } from 'vitest';

import { getSyncMetadataStorageKey } from '#shared/adapters/persistence/sync-metadata/get-storage-key';

describe('getSyncMetadataStorageKey', () => {
  it('scopes the storage key to the supplied account namespace', () => {
    expect(getSyncMetadataStorageKey('account-a:workspace-b')).toBe(
      'budget-sync-metadata:account-a:workspace-b',
    );
  });
});
