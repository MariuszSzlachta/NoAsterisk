import { describe, expect, it } from 'vitest';

import { detectDuplicatesInBatch } from '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch';
import type { TransactionRow } from '#features/csv-import/model/transformation/types/transaction-row';

describe('detectDuplicatesInBatch', () => {
  it('marks the second match as a warning and later matches as duplicates', () => {
    const first: TransactionRow = {
      id: 'row-1',
      date: '2025-01-02',
      title: 'Synthetic Purchase',
      amount: -12.5,
      currency: 'PLN',
      status: 'ok',
    };
    const second: TransactionRow = { ...first, id: 'row-2' };
    const third: TransactionRow = { ...first, id: 'row-3' };

    const result = detectDuplicatesInBatch([first, second, third]);

    expect(result.map((row) => row.status)).toEqual([
      'ok',
      'warning',
      'duplicate',
    ]);
    expect(first.status).toBe('ok');
  });
});
