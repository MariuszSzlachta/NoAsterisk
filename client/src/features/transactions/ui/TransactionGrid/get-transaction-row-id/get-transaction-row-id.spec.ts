import { describe, expect, it } from 'vitest';

import type { TransactionViewModel } from '#features/transactions/model/types';
import { getTransactionRowId } from '#features/transactions/ui/TransactionGrid/get-transaction-row-id';

describe('getTransactionRowId', () => {
  it('returns the stable identifier of a transaction row', () => {
    const transaction: TransactionViewModel = {
      id: 'transaction-42',
      date: '2026-12-01',
      merchant: 'Market',
      amount: 1250,
      currency: 'PLN',
      dateFormatted: '2026-12-01',
      description: 'Groceries',
      categoryLabel: 'Food',
      type: 'expense',
    };

    expect(getTransactionRowId(transaction)).toBe('transaction-42');
  });
});
