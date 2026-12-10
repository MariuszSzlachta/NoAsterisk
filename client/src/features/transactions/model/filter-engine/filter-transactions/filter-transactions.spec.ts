import { describe, expect, it } from 'vitest';

import { filterTransactions } from '#features/transactions/model/filter-engine/filter-transactions';
import type { TransactionViewModel } from '#features/transactions/model/types';

const ROWS: ReadonlyArray<TransactionViewModel> = [
  {
    id: 'income-1',
    date: '2026-06-10',
    dateFormatted: '10.06.2026',
    merchant: 'Employer',
    description: 'Monthly payment',
    amount: 100,
    currency: 'PLN',
    type: 'income',
  },
  {
    id: 'expense-1',
    date: '2026-06-15',
    dateFormatted: '15.06.2026',
    merchant: 'Market',
    description: 'Groceries',
    amount: -50,
    currency: 'PLN',
    type: 'expense',
    categoryId: 'groceries',
  },
];

describe('filterTransactions', () => {
  it('applies type, category, dates, and case-insensitive search', () => {
    expect(
      filterTransactions(ROWS, {
        type: 'expense',
        categoryId: 'groceries',
        dateFrom: '2026-06-12',
        search: 'GROCERIES',
      }).map((row) => row.id),
    ).toEqual(['expense-1']);
  });
});
