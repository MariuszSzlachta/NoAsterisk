import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it } from 'vitest';

import { matchesMetric } from '#features/analytics/model/category-drilldown/matches-metric';

const transactionWithAmount = (amount: number): StoredTransaction => ({
  id: 'transaction-1',
  date: '2026-01-01',
  description: 'Transaction',
  amount,
  currency: 'PLN',
  contentHash: 'hash-1',
  batchId: 'batch-1',
  importedAt: '2026-01-02T00:00:00.000Z',
});

describe('matchesMetric', () => {
  it('matches negative amounts as expenses', () => {
    expect(matchesMetric(transactionWithAmount(-42), 'expenses')).toBe(true);
  });

  it('does not match non-negative amounts as expenses', () => {
    expect(matchesMetric(transactionWithAmount(42), 'expenses')).toBe(false);
    expect(matchesMetric(transactionWithAmount(0), 'expenses')).toBe(false);
  });

  it('matches positive amounts as income', () => {
    expect(matchesMetric(transactionWithAmount(42), 'income')).toBe(true);
  });

  it('does not match non-positive amounts as income', () => {
    expect(matchesMetric(transactionWithAmount(-42), 'income')).toBe(false);
    expect(matchesMetric(transactionWithAmount(0), 'income')).toBe(false);
  });
});
