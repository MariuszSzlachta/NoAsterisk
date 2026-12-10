import { describe, expect, it } from 'vitest';

import { paginateTransactions } from '#features/transactions/model/filter-engine/paginate-transactions';
import type { TransactionViewModel } from '#features/transactions/model/types';

const ROWS: ReadonlyArray<TransactionViewModel> = [
  {
    id: 'first',
    date: '2026-06-01',
    dateFormatted: '01.06.2026',
    merchant: 'Market',
    description: '',
    amount: 1,
    currency: 'PLN',
    type: 'expense',
  },
  {
    id: 'second',
    date: '2026-06-02',
    dateFormatted: '02.06.2026',
    merchant: 'Shop',
    description: '',
    amount: 2,
    currency: 'PLN',
    type: 'income',
  },
];

describe('paginateTransactions', () => {
  it('clamps pages to the valid range while retaining totals', () => {
    expect(paginateTransactions(ROWS, 4, 1, 8)).toMatchObject({
      items: [],
      total: 8,
      totalFiltered: 2,
      page: 2,
      totalPages: 2,
    });
  });
});
