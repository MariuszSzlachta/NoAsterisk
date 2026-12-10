import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it } from 'vitest';

import { computeCategoryDrilldown } from '#features/analytics/model/category-drilldown/category-drilldown';
import { getArrayEntry } from '#shared/lib/get-array-entry';

const tx = (
  id: string,
  amount: number,
  date: string,
  categoryId?: string,
): StoredTransaction =>
  ({
    id,
    amount,
    date,
    description: `Desc ${id}`,
    categoryId,
    currency: 'PLN',
    contentHash: `hash-${id}`,
    batchId: 'batch-test',
    importedAt: '2026-01-01T00:00:00.000Z',
  }) satisfies StoredTransaction;

const dateRange = { from: '2026-01-01', to: '2026-06-30' };
const now = new Date(2026, 5, 30); // June 30, 2026 — deterministic

describe('computeCategoryDrilldown', () => {
  const transactions = [
    tx('t1', -100, '2026-01-10', 'cat-groceries'),
    tx('t2', -200, '2026-02-15', 'cat-groceries'),
    tx('t3', -50, '2026-03-20', 'cat-groceries'),
    tx('t4', -300, '2026-01-05', 'cat-transport'), // different category
    tx('t5', 5000, '2026-01-01', 'cat-salary'), // income, not expense
  ];

  it('returns trend series with category as id', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-groceries',
      dateRange,
      'expenses',
      now,
    );
    expect(result.trend.id).toBe('cat-groceries');
  });

  it('trend has 6 data points (6 months)', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-groceries',
      dateRange,
      'expenses',
      now,
    );
    expect(result.trend.data).toHaveLength(6);
  });

  it('trend respects metric filter (only expenses)', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-groceries',
      dateRange,
      'expenses',
      now,
    );
    // All trend data points should sum only negative amounts for groceries
    const totalTrend = result.trend.data.reduce((s, p) => s + p.y, 0);
    // 100 + 200 + 50 = 350
    expect(totalTrend).toBe(350);
  });

  it('trend respects dateRange filter', () => {
    const narrowRange = { from: '2026-02-01', to: '2026-03-31' };
    const result = computeCategoryDrilldown(
      transactions,
      'cat-groceries',
      narrowRange,
      'expenses',
      now,
    );
    // Only t2 (Feb) and t3 (Mar) should be in trend
    const totalTrend = result.trend.data.reduce((s, p) => s + p.y, 0);
    expect(totalTrend).toBe(250); // 200 + 50
  });

  it('returns recent transactions sorted by date descending', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-groceries',
      dateRange,
      'expenses',
      now,
    );
    expect(getArrayEntry(result.transactions, 0).date).toBe('2026-03-20');
    expect(getArrayEntry(result.transactions, 1).date).toBe('2026-02-15');
    expect(getArrayEntry(result.transactions, 2).date).toBe('2026-01-10');
  });

  it('transactions have absolute amounts', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-groceries',
      dateRange,
      'expenses',
      now,
    );
    expect(getArrayEntry(result.transactions, 0).amount).toBe(50);
    expect(getArrayEntry(result.transactions, 1).amount).toBe(200);
  });

  it('caps at 10 transactions', () => {
    const manyTx = Array.from({ length: 15 }, (_, i) =>
      tx(
        `tx-${String(i)}`,
        -10,
        `2026-01-${String(i + 1).padStart(2, '0')}`,
        'cat-groceries',
      ),
    );
    const result = computeCategoryDrilldown(
      manyTx,
      'cat-groceries',
      dateRange,
      'expenses',
      now,
    );
    expect(result.transactions).toHaveLength(10);
  });

  it('filters by metric (income only)', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-salary',
      dateRange,
      'income',
      now,
    );
    expect(result.transactions).toHaveLength(1);
    expect(getArrayEntry(result.transactions, 0).amount).toBe(5000);
  });

  it('returns empty transactions when category has no matches', () => {
    const result = computeCategoryDrilldown(
      transactions,
      'cat-unknown',
      dateRange,
      'expenses',
      now,
    );
    expect(result.transactions).toEqual([]);
  });
});
