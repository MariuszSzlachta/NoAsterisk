import { describe, expect, it } from 'vitest';

import { computeStats } from '#features/transactions/model/filter-engine/compute-stats';
import type { TransactionViewModel } from '#features/transactions/model/types';

const ROWS: ReadonlyArray<TransactionViewModel> = [
  {
    id: 'expense',
    date: '2026-06-01',
    dateFormatted: '01.06.2026',
    merchant: 'Market',
    description: '',
    amount: -5,
    currency: 'PLN',
    type: 'expense',
  },
  {
    id: 'income',
    date: '2026-06-02',
    dateFormatted: '02.06.2026',
    merchant: 'Employer',
    description: '',
    amount: 10,
    currency: 'PLN',
    type: 'income',
    categoryId: 'income',
  },
];

describe('computeStats', () => {
  it('aggregates income, expenses, and uncategorized entries', () => {
    expect(computeStats(ROWS)).toEqual({
      totalCount: 2,
      uncategorizedCount: 1,
      expenseSum: -5,
      incomeSum: 10,
    });
  });
});
