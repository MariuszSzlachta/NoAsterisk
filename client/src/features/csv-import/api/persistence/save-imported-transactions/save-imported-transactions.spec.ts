import type { StoredTransaction } from '#model/transaction/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveImportedTransactions } from '#features/csv-import/api/persistence/save-imported-transactions';
import { SHA_256_HEX_LENGTH } from '#shared/adapters/persistence/crypto/constants';
import { getArrayEntry } from '#shared/lib/get-array-entry';

const VALID_CONTENT_HASH = 'a'.repeat(SHA_256_HEX_LENGTH);

type PutManyIfAbsent = (
  records: ReadonlyArray<StoredTransaction>,
  getDuplicateKey: (record: StoredTransaction) => string,
) => ReturnType<typeof saveImportedTransactions>;

interface TestRepository {
  readonly putManyIfAbsent: PutManyIfAbsent;
}

type RepositoryFactory = (
  collection: string,
  validator: (value: object) => value is StoredTransaction,
  getId: (record: StoredTransaction) => string,
) => TestRepository;

const persistenceMocks = vi.hoisted(() => {
  const putManyIfAbsent = vi.fn<PutManyIfAbsent>();

  return {
    putManyIfAbsent,
    repository: vi.fn<RepositoryFactory>(() => ({ putManyIfAbsent })),
  };
});

vi.mock('#shared/adapters/persistence/session', () => ({
  encryptedPersistence: {
    repository: persistenceMocks.repository,
  },
}));

const transaction: StoredTransaction = {
  id: 'tx-1',
  date: '2026-01-15',
  description: 'Masked title',
  amount: -100,
  currency: 'PLN',
  contentHash: VALID_CONTENT_HASH,
  batchId: 'batch-1',
  importedAt: '2026-01-15T12:00:00.000Z',
};

describe('saveImportedTransactions', () => {
  beforeEach(() => {
    persistenceMocks.putManyIfAbsent.mockReset();
    persistenceMocks.repository.mockClear();
  });

  it('writes through the encrypted repository using contentHash as deduplication key', async () => {
    persistenceMocks.putManyIfAbsent.mockImplementation(
      (
        records: ReadonlyArray<StoredTransaction>,
        getDuplicateKey: (record: StoredTransaction) => string,
      ) => {
        expect(getDuplicateKey(transaction)).toBe(VALID_CONTENT_HASH);
        return Promise.resolve({ written: records, duplicatesSkipped: 0 });
      },
    );

    await expect(saveImportedTransactions([transaction])).resolves.toEqual({
      written: [transaction],
      duplicatesSkipped: 0,
    });

    const [collection, validator, getId] = getArrayEntry(
      persistenceMocks.repository.mock.calls,
      0,
    );
    expect(collection).toBe('transactions');
    expect(validator(transaction)).toBe(true);
    expect(getId(transaction)).toBe(transaction.id);
    expect(persistenceMocks.putManyIfAbsent).toHaveBeenCalledWith(
      [transaction],
      expect.any(Function),
    );
  });

  it('rejects invalid records before invoking persistence', async () => {
    const invalid = { ...transaction, amount: Number.NaN };

    await expect(saveImportedTransactions([invalid])).rejects.toThrow(
      'failed validation',
    );
    expect(persistenceMocks.putManyIfAbsent).not.toHaveBeenCalled();
  });

  it('rejects raw CSV fields before invoking persistence', async () => {
    const invalid = { ...transaction, source: 'Original PII' };

    await expect(saveImportedTransactions([invalid])).rejects.toThrow(
      'failed validation',
    );
    expect(persistenceMocks.putManyIfAbsent).not.toHaveBeenCalled();
  });

  it('rejects blank required fields before invoking persistence', async () => {
    const invalid = { ...transaction, description: '   ' };

    await expect(saveImportedTransactions([invalid])).rejects.toThrow(
      'failed validation',
    );
    expect(persistenceMocks.putManyIfAbsent).not.toHaveBeenCalled();
  });
});
