import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it } from 'vitest';

import { buildMonthlyTrend } from '#features/analytics/model/category-drilldown/build-monthly-trend';

const createTransaction = (
  id: string,
  amount: number,
  date: string,
  categoryId: string,
): StoredTransaction =>
  ({
    id,
    amount,
    date,
    description: `Transaction ${id}`,
    categoryId,
    currency: 'PLN',
    contentHash: `hash-${id}`,
    batchId: 'batch-1',
    importedAt: '2026-01-01T00:00:00.000Z',
  }) satisfies StoredTransaction;

describe('buildMonthlyTrend', () => {
  it('builds six monthly points and sums matching expense magnitudes', () => {
    const transactions = [
      createTransaction('feb-expense', -12.345, '2026-02-15', 'food'),
      createTransaction('feb-income', 80, '2026-02-16', 'food'),
      createTransaction('mar-expense', -7.5, '2026-03-10', 'food'),
      createTransaction('mar-other-category', -100, '2026-03-11', 'travel'),
    ];

    const result = buildMonthlyTrend(
      transactions,
      'food',
      { from: '2026-02-01', to: '2026-06-30' },
      'expenses',
      new Date(2026, 5, 30),
    );

    expect(result.id).toBe('food');
    expect(result.data).toHaveLength(6);
    expect(result.data.map(({ y }) => y)).toEqual([0, 12.35, 7.5, 0, 0, 0]);
  });

  it('honors the requested date range', () => {
    const transactions = [
      createTransaction('jan-expense', -20, '2026-01-15', 'food'),
      createTransaction('feb-expense', -30, '2026-02-15', 'food'),
    ];

    const result = buildMonthlyTrend(
      transactions,
      'food',
      { from: '2026-02-01', to: '2026-06-30' },
      'expenses',
      new Date(2026, 5, 30),
    );

    expect(result.data.map(({ y }) => y)).toEqual([0, 30, 0, 0, 0, 0]);
  });
});
