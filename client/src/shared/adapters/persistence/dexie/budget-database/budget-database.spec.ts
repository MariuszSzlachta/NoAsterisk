import { describe, expect, it } from 'vitest';

import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';

describe('BudgetDatabase', () => {
  it('creates the encrypted record and metadata tables', async () => {
    const database = new BudgetDatabase(`budget-test-${crypto.randomUUID()}`);

    try {
      await database.open();

      expect(database.records.name).toBe('records');
      expect(database.metadata.name).toBe('metadata');
      expect(database.records.schema.primKey.keyPath).toEqual([
        'collection',
        'id',
      ]);
      expect(database.metadata.schema.primKey.keyPath).toBe('id');
    } finally {
      database.close();
      await database.delete();
    }
  });
});
