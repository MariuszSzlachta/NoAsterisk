import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it } from 'vitest';

import { computeMetricForPeriod } from '#features/analytics/model/metric-computation/compute-metric-for-period';

const transaction = (amount: number, date: string): StoredTransaction =>
  ({
    id: `tx-${date}-${String(amount)}`,
    amount,
    date,
    description: 'test',
    categoryId: undefined,
    currency: 'PLN',
    contentHash: `hash-${date}-${String(amount)}`,
    batchId: 'batch-test',
    importedAt: '2026-01-01T00:00:00.000Z',
  }) satisfies StoredTransaction;

describe('computeMetricForPeriod', () => {
  const allTransactions = [
    transaction(8000, '2026-01-01'),
    transaction(-1500, '2026-01-15'),
    transaction(-500, '2026-01-20'),
    transaction(2000, '2026-02-01'),
  ];
  const periodTransactions = allTransactions.slice(0, 3);

  it('sums positive amounts in the period for income', () => {
    expect(
      computeMetricForPeriod(
        periodTransactions,
        allTransactions,
        '2026-01-31',
        'income',
      ),
    ).toBe(8000);
  });

  it('returns the absolute sum of negative amounts in the period for expenses', () => {
    expect(
      computeMetricForPeriod(
        periodTransactions,
        allTransactions,
        '2026-01-31',
        'expenses',
      ),
    ).toBe(2000);
  });

  it('subtracts period expenses from period income for savings', () => {
    expect(
      computeMetricForPeriod(
        periodTransactions,
        allTransactions,
        '2026-01-31',
        'savings',
      ),
    ).toBe(6000);
  });

  it('sums all transactions up to the range end for balance', () => {
    expect(
      computeMetricForPeriod(
        periodTransactions,
        allTransactions,
        '2026-01-31',
        'balance',
      ),
    ).toBe(6000);
  });

  it('returns zero for empty transaction lists', () => {
    expect(computeMetricForPeriod([], [], '2026-01-31', 'income')).toBe(0);
  });
});
