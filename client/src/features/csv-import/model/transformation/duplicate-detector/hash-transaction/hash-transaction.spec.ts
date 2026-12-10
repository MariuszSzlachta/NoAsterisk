import { describe, expect, it } from 'vitest';

import { hashTransaction } from '#features/csv-import/model/transformation/duplicate-detector/hash-transaction';
import type { TransactionRow } from '#features/csv-import/model/transformation/types/transaction-row';

describe('hashTransaction', () => {
  it('normalizes the title and combines it with date and amount', () => {
    const row: TransactionRow = {
      id: 'row-1',
      date: '2025-01-02',
      title: '  Synthetic Purchase  ',
      amount: -12.5,
      currency: 'PLN',
      status: 'ok',
    };

    expect(hashTransaction(row)).toBe('2025-01-02|-12.5|synthetic purchase');
  });
});
