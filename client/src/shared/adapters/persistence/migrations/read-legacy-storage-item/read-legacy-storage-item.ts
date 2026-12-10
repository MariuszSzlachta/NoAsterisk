import type { LegacyStorageReadResult } from '#shared/adapters/persistence/migrations/read-legacy-storage-item/types';

export const readLegacyStorageItem = (key: string): LegacyStorageReadResult => {
  try {
    return { status: 'read', value: localStorage.getItem(key) };
  } catch {
    return { status: 'unavailable' };
  }
};
