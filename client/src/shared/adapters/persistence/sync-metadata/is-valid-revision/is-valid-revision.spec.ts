import { describe, expect, it } from 'vitest';

import { isValidSyncRevision } from '#shared/adapters/persistence/sync-metadata/is-valid-revision';

describe('isValidSyncRevision', () => {
  it('accepts safe non-negative integers', () => {
    expect(isValidSyncRevision(0)).toBe(true);
    expect(isValidSyncRevision(Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(isValidSyncRevision(-1)).toBe(false);
    expect(isValidSyncRevision(1.5)).toBe(false);
  });
});
