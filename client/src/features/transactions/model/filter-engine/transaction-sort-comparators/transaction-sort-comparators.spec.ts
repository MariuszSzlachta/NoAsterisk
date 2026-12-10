import { describe, expect, it } from 'vitest';

import { TRANSACTION_SORT_COMPARATORS } from '#features/transactions/model/filter-engine/transaction-sort-comparators';
import type { TransactionViewModel } from '#features/transactions/model/types';

describe('TRANSACTION_SORT_COMPARATORS', () => {
  it('orders dates and amounts using their natural ascending order', () => {
    const first: TransactionViewModel = {
      id: 'first',
      date: '2026-06-01',
      dateFormatted: '01.06.2026',
      merchant: 'Market',
      description: '',
      amount: 10,
      currency: 'PLN',
      type: 'expense',
    };
    const second = { ...first, date: '2026-06-02', amount: 20 };

    expect(TRANSACTION_SORT_COMPARATORS.date(first, second)).toBeLessThan(0);
    expect(TRANSACTION_SORT_COMPARATORS.amount(first, second)).toBe(-10);
  });
});
