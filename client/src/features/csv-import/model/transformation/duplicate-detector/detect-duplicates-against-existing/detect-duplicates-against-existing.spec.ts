import { describe, expect, it } from 'vitest';

import { detectDuplicatesAgainstExisting } from '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-against-existing';
import { hashTransaction } from '#features/csv-import/model/transformation/duplicate-detector/hash-transaction';
import type { TransactionRow } from '#features/csv-import/model/transformation/types/transaction-row';

describe('detectDuplicatesAgainstExisting', () => {
  it('marks an existing match without changing the source row', () => {
    const row: TransactionRow = {
      id: 'row-1',
      date: '2025-01-02',
      title: 'Synthetic Purchase',
      amount: -12.5,
      currency: 'PLN',
      status: 'ok',
    };

    const result = detectDuplicatesAgainstExisting(
      [row],
      new Set([hashTransaction(row)]),
    );

    expect(result[0]?.status).toBe('duplicate');
    expect(result[0]?.statusReason).toBe('Already imported');
    expect(row.status).toBe('ok');
  });
});
