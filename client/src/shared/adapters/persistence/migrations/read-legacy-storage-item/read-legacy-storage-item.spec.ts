import { afterEach, describe, expect, it, vi } from 'vitest';

import { readLegacyStorageItem } from '#shared/adapters/persistence/migrations/read-legacy-storage-item';

describe('readLegacyStorageItem', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('distinguishes a missing key from a stored value', () => {
    expect(readLegacyStorageItem('missing-key')).toEqual({
      status: 'read',
      value: null,
    });
    localStorage.setItem('saved-key', 'saved-value');

    expect(readLegacyStorageItem('saved-key')).toEqual({
      status: 'read',
      value: 'saved-value',
    });
  });

  it('reports unavailable storage when access throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage access denied');
    });

    expect(readLegacyStorageItem('any-key')).toEqual({ status: 'unavailable' });
  });
});
