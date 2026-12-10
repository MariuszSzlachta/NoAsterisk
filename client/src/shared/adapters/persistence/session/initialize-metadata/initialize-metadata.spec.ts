import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { initializePersistenceMetadata } from '#shared/adapters/persistence/session/initialize-metadata';

describe('initializePersistenceMetadata', () => {
  it('persists new metadata and reuses it when initialized again', async () => {
    const database = new BudgetDatabase(`metadata-${crypto.randomUUID()}`);

    try {
      await database.open();

      const first = await initializePersistenceMetadata(database, 'passphrase');
      const second = await initializePersistenceMetadata(
        database,
        'passphrase',
      );

      expect(first.metadata).toMatchObject({
        id: 'database',
        legacyMigration: 'pending',
      });
      expect(second.metadata).toEqual(first.metadata);
      expect(second.key.algorithm).toMatchObject({ name: 'AES-GCM' });
      await expect(database.metadata.get('database')).resolves.toEqual(
        first.metadata,
      );
    } finally {
      database.close();
      await database.delete();
    }
  });
});
