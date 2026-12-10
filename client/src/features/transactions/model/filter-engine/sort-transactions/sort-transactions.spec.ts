import { describe, expect, it } from 'vitest';

import { sortTransactions } from '#features/transactions/model/filter-engine/sort-transactions';
import type { TransactionViewModel } from '#features/transactions/model/types';

const ROWS: ReadonlyArray<TransactionViewModel> = [
  {
    id: 'later',
    date: '2026-06-02',
    dateFormatted: '02.06.2026',
    merchant: 'Market',
    description: '',
    amount: 20,
    currency: 'PLN',
    type: 'expense',
  },
  {
    id: 'earlier',
    date: '2026-06-01',
    dateFormatted: '01.06.2026',
    merchant: 'Shop',
    description: '',
    amount: 10,
    currency: 'PLN',
    type: 'expense',
  },
];

describe('sortTransactions', () => {
  it('sorts without mutating its readonly input', () => {
    expect(
      sortTransactions(ROWS, { field: 'date', direction: 'asc' }).map(
        (row) => row.id,
      ),
    ).toEqual(['earlier', 'later']);
    expect(ROWS.map((row) => row.id)).toEqual(['later', 'earlier']);
  });
});
