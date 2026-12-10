import type { StoredTransaction } from '#model/transaction/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveImportedBatch } from '#features/csv-import/api/persistence/save-imported-batch';
import type { EncryptedPersistence } from '#shared/adapters/persistence/session';

const putManyIfAbsentWithRelatedMock = vi.hoisted(() =>
  vi.fn<EncryptedPersistence['putManyIfAbsentWithRelated']>(),
);

vi.mock('#shared/adapters/persistence/session', () => ({
  encryptedPersistence: {
    putManyIfAbsentWithRelated: putManyIfAbsentWithRelatedMock,
  },
}));

const RECORD: StoredTransaction = {
  id: 'transaction-1',
  date: '2026-09-01',
  description: 'Safe title',
  amount: -10,
  currency: 'PLN',
  contentHash: 'a'.repeat(64),
  batchId: 'batch-1',
  importedAt: '2026-09-08T10:00:00.000Z',
};

describe('saveImportedBatch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    putManyIfAbsentWithRelatedMock.mockResolvedValue({
      written: [RECORD],
      duplicatesSkipped: 2,
    });
  });

  it('returns the history summary produced by the same atomic write', async () => {
    const result = await saveImportedBatch([RECORD], {
      batchId: 'batch-1',
      fileName: 'statement.csv',
      completedAt: '2026-09-08T10:00:00.000Z',
      rejectedCount: 3,
    });

    expect(result).toEqual({
      written: [RECORD],
      duplicatesSkipped: 2,
      historyRecord: {
        batchId: 'batch-1',
        fileName: 'statement.csv',
        completedAt: '2026-09-08T10:00:00.000Z',
        acceptedCount: 1,
        duplicateCount: 2,
        rejectedCount: 3,
      },
    });
    expect(putManyIfAbsentWithRelatedMock).toHaveBeenCalledTimes(1);

    const createRelatedWrite =
      putManyIfAbsentWithRelatedMock.mock.calls[0]?.[1];
    const relatedWrite = createRelatedWrite?.({
      written: [RECORD],
      duplicatesSkipped: 2,
    });

    expect(relatedWrite?.records).toEqual([
      expect.objectContaining({
        batchId: 'batch-1',
        acceptedCount: 1,
        duplicateCount: 2,
        rejectedCount: 3,
      }),
    ]);
  });

  it('rejects malformed imported records before opening persistence', async () => {
    await expect(
      saveImportedBatch([{ ...RECORD, description: '' }], {
        batchId: 'batch-1',
        fileName: 'statement.csv',
        completedAt: '2026-09-08T10:00:00.000Z',
        rejectedCount: 0,
      }),
    ).rejects.toThrow('Imported transactions failed validation');

    expect(putManyIfAbsentWithRelatedMock).not.toHaveBeenCalled();
  });
});
