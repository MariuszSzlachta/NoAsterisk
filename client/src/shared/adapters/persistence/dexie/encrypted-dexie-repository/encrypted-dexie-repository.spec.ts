import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { createEncryptedDexieRepository } from '#shared/adapters/persistence/dexie/encrypted-dexie-repository';

interface TestRecord {
  readonly id: string;
  readonly value: string;
}

const isTestRecord = (value: object): value is TestRecord =>
  'id' in value &&
  typeof value.id === 'string' &&
  'value' in value &&
  typeof value.value === 'string';

describe('createEncryptedDexieRepository', () => {
  it('encrypts records at rest and decrypts them through the repository API', async () => {
    const database = new BudgetDatabase(`repository-${crypto.randomUUID()}`);
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const repository = createEncryptedDexieRepository(
      () => database,
      'rules',
      () => key,
      isTestRecord,
      ({ id }) => id,
      async (task) => task(),
    );
    const records: ReadonlyArray<TestRecord> = [
      { id: 'rule-a', value: 'first' },
      { id: 'rule-b', value: 'second' },
    ];

    try {
      await database.open();
      await repository.putMany(records);

      expect(
        await database.records.get(['rules', 'rule-a']),
      ).not.toHaveProperty('value');
      await expect(repository.get('rule-a')).resolves.toEqual(records[0]);
      await expect(repository.getAll()).resolves.toEqual(records);
    } finally {
      database.close();
      await database.delete();
    }
  });
});
