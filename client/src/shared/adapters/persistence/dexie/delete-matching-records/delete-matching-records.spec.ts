import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { encryptRecord } from '#shared/adapters/persistence/crypto';
import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { deleteMatchingRecords } from '#shared/adapters/persistence/dexie/delete-matching-records';
import { RULES_COLLECTION } from '#shared/adapters/persistence/ports';

interface TestRecord {
  readonly id: string;
  readonly shouldDelete: boolean;
}

const isTestRecord = (value: object): value is TestRecord =>
  'id' in value &&
  typeof value.id === 'string' &&
  'shouldDelete' in value &&
  typeof value.shouldDelete === 'boolean';

const createTestKey = async (): Promise<CryptoKey> =>
  crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);

describe('deleteMatchingRecords', () => {
  it('deletes only records selected by the collection predicate', async () => {
    const database = new BudgetDatabase(
      `delete-matching-${crypto.randomUUID()}`,
    );
    const key = await createTestKey();
    await database.open();

    try {
      await database.records.bulkPut([
        await encryptRecord(
          RULES_COLLECTION,
          'remove-me',
          { id: 'remove-me', shouldDelete: true } satisfies TestRecord,
          key,
        ),
        await encryptRecord(
          RULES_COLLECTION,
          'keep-me',
          { id: 'keep-me', shouldDelete: false } satisfies TestRecord,
          key,
        ),
      ]);

      await deleteMatchingRecords(
        database,
        () => key,
        [
          {
            collection: RULES_COLLECTION,
            validator: isTestRecord,
            shouldDelete: (record) =>
              isTestRecord(record) && record.shouldDelete,
          },
        ],
        (task) => task(),
      );

      expect((await database.records.toArray()).map(({ id }) => id)).toEqual([
        'keep-me',
      ]);
    } finally {
      await database.delete();
    }
  });
});
