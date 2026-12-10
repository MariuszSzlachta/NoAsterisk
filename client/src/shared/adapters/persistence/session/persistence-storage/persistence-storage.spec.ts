import { afterEach, describe, expect, it } from 'vitest';

import { clearPersistenceStorage } from '#shared/adapters/persistence/session/persistence-storage';
import { PERSISTENCE_STORAGE_KEYS } from '#shared/adapters/persistence/storage-keys';

const ALL_STORAGE_KEYS = [
  ...Object.values(PERSISTENCE_STORAGE_KEYS.legacy),
  ...Object.values(PERSISTENCE_STORAGE_KEYS.preferences),
];

describe('clearPersistenceStorage', () => {
  afterEach(() => {
    ALL_STORAGE_KEYS.forEach((key) => {
      localStorage.removeItem(key);
    });
  });

  it('clears legacy data while preserving preferences by default', () => {
    ALL_STORAGE_KEYS.forEach((key) => {
      localStorage.setItem(key, 'synthetic');
    });

    clearPersistenceStorage(false);

    Object.values(PERSISTENCE_STORAGE_KEYS.legacy).forEach((key) => {
      expect(localStorage.getItem(key)).toBeNull();
    });
    Object.values(PERSISTENCE_STORAGE_KEYS.preferences).forEach((key) => {
      expect(localStorage.getItem(key)).toBe('synthetic');
    });
  });
});
