import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { buildRotationJournalDatabase } from '#shared/adapters/persistence/dexie/testing/build-rotation-journal-database';

describe('buildRotationJournalDatabase', () => {
  it('stores a pending rotation journal scoped to its generated vault', async () => {
    const { database, metadata } = await buildRotationJournalDatabase();

    try {
      expect(metadata.pendingRotation?.currentKeyId).toBe('current-key');
      expect(metadata.pendingRotation?.nextKeyId).toBe('next-key');
      expect(metadata.accountId).toBe(metadata.sentinel.header.accountId);
      await database.open();
      await expect(database.metadata.get('vault')).resolves.toEqual(metadata);
    } finally {
      database.close();
      await database.delete();
    }
  });
});
