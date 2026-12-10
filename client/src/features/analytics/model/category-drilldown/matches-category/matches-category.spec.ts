import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it } from 'vitest';

import { UNCATEGORIZED_CATEGORY_ID } from '#features/analytics/model/category-breakdown/uncategorized-category-id';
import { matchesCategory } from '#features/analytics/model/category-drilldown/matches-category';

const categorizedTransaction: StoredTransaction = {
  id: 'transaction-1',
  date: '2026-01-01',
  description: 'Groceries',
  amount: -42,
  currency: 'PLN',
  categoryId: 'food',
  contentHash: 'hash-1',
  batchId: 'batch-1',
  importedAt: '2026-01-02T00:00:00.000Z',
};

const uncategorizedTransaction: StoredTransaction = {
  id: 'transaction-2',
  date: '2026-01-01',
  description: 'Unsorted expense',
  amount: -12,
  currency: 'PLN',
  contentHash: 'hash-2',
  batchId: 'batch-1',
  importedAt: '2026-01-02T00:00:00.000Z',
};

describe('matchesCategory', () => {
  it('matches a transaction with the requested category', () => {
    expect(matchesCategory(categorizedTransaction, 'food')).toBe(true);
  });

  it('does not match a transaction from another category', () => {
    expect(matchesCategory(categorizedTransaction, 'travel')).toBe(false);
  });

  it('uses the uncategorized category id when the transaction has no category', () => {
    expect(
      matchesCategory(uncategorizedTransaction, UNCATEGORIZED_CATEGORY_ID),
    ).toBe(true);
  });
});
