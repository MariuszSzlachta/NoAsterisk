import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { migrateLegacyLocalStorage } from '#shared/adapters/persistence/migrations/legacy-local-storage';
import type { DatabaseMetadataRecord } from '#shared/adapters/persistence/ports';
import { initializePersistenceMetadata } from '#shared/adapters/persistence/session/initialize-metadata';

describe('migrateLegacyLocalStorage', () => {
  it('skips a migration already marked complete', async () => {
    const database = new BudgetDatabase(`legacy-skip-${crypto.randomUUID()}`);

    try {
      await database.open();
      const { metadata, key } = await initializePersistenceMetadata(
        database,
        'passphrase',
      );
      const completedMetadata: DatabaseMetadataRecord = {
        ...metadata,
        legacyMigration: 'complete',
      };

      await expect(
        migrateLegacyLocalStorage(database, key, completedMetadata),
      ).resolves.toEqual({ status: 'skipped' });
    } finally {
      database.close();
      await database.delete();
    }
  });
});
