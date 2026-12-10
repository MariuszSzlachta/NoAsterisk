import { describe, expect, it } from 'vitest';

import type { TransactionViewModel } from '#features/transactions/model/types';
import { amountComparator } from '#features/transactions/ui/constants/amount-comparator';

const TRANSACTION: TransactionViewModel = {
  id: 'transaction-1',
  date: '2026-12-09',
  dateFormatted: '09.12.2026',
  merchant: 'Market',
  description: 'Groceries',
  amount: 0,
  currency: 'EUR',
  type: 'expense',
};

describe('amountComparator', () => {
  it('orders finite amounts in ascending order', () => {
    expect(amountComparator(12, 42, TRANSACTION, TRANSACTION)).toBeLessThan(0);
    expect(amountComparator(42, 12, TRANSACTION, TRANSACTION)).toBeGreaterThan(
      0,
    );
    expect(amountComparator(12, 12, TRANSACTION, TRANSACTION)).toBe(0);
  });

  it('places values without a finite amount after finite amounts', () => {
    expect(
      amountComparator(undefined, 12, TRANSACTION, TRANSACTION),
    ).toBeGreaterThan(0);
    expect(
      amountComparator(12, undefined, TRANSACTION, TRANSACTION),
    ).toBeLessThan(0);
    expect(amountComparator('first', 'second', TRANSACTION, TRANSACTION)).toBe(
      0,
    );
  });
});
