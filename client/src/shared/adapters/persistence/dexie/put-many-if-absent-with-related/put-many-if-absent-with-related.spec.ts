import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { putManyIfAbsentWithRelated } from '#shared/adapters/persistence/dexie/put-many-if-absent-with-related';
import {
  TRANSACTIONS_COLLECTION,
  type EncryptedCollectionWriteIfAbsent,
} from '#shared/adapters/persistence/ports';

interface TestRecord {
  readonly id: string;
  readonly duplicateKey: string;
}

const isTestRecord = (value: object): value is TestRecord =>
  'id' in value &&
  typeof value.id === 'string' &&
  'duplicateKey' in value &&
  typeof value.duplicateKey === 'string';

const createTestKey = async (): Promise<CryptoKey> =>
  crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);

describe('putManyIfAbsentWithRelated', () => {
  it('skips repeated duplicate keys and writes each primary record once', async () => {
    const database = new BudgetDatabase(
      `put-many-related-${crypto.randomUUID()}`,
    );
    const key = await createTestKey();
    const write: EncryptedCollectionWriteIfAbsent<TestRecord> = {
      collection: TRANSACTIONS_COLLECTION,
      records: [
        { id: 'first', duplicateKey: 'same' },
        { id: 'second', duplicateKey: 'same' },
      ],
      validator: isTestRecord,
      getId: (record) => record.id,
      getDuplicateKey: (record) => record.duplicateKey,
    };
    await database.open();

    try {
      const result = await putManyIfAbsentWithRelated(
        database,
        () => key,
        write,
        () => ({
          collection: 'rules',
          records: [],
          getId: (record: TestRecord) => record.id,
        }),
        (task) => task(),
      );

      expect(result).toEqual({
        written: [{ id: 'first', duplicateKey: 'same' }],
        duplicatesSkipped: 1,
      });
      expect((await database.records.toArray()).map(({ id }) => id)).toEqual([
        'first',
      ]);
    } finally {
      await database.delete();
    }
  });
});
