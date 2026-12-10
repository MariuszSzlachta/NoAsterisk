import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it } from 'vitest';

import type { Bucket } from '#features/analytics/model/buckets';
import { computeMetricForBucket } from '#features/analytics/model/metric-computation/compute-metric-for-bucket';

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

const bucket: Bucket = {
  label: 'Jan',
  start: '2026-01-01',
  end: '2026-01-31',
};

describe('computeMetricForBucket', () => {
  const transactions = [
    transaction(5000, '2026-01-10'),
    transaction(-200, '2026-01-15'),
    transaction(-300, '2026-01-20'),
    transaction(1000, '2026-02-05'),
  ];

  it('sums only positive amounts in the bucket for income', () => {
    expect(
      computeMetricForBucket(transactions, bucket, 'income', transactions),
    ).toBe(5000);
  });

  it('returns the absolute sum of negative amounts in the bucket for expenses', () => {
    expect(
      computeMetricForBucket(transactions, bucket, 'expenses', transactions),
    ).toBe(500);
  });

  it('subtracts bucket expenses from bucket income for savings', () => {
    expect(
      computeMetricForBucket(transactions, bucket, 'savings', transactions),
    ).toBe(4500);
  });

  it('sums all transactions up to the bucket end for balance', () => {
    expect(
      computeMetricForBucket(transactions, bucket, 'balance', transactions),
    ).toBe(4500);
  });

  it('returns zero for an empty transaction list', () => {
    expect(computeMetricForBucket([], bucket, 'income', [])).toBe(0);
  });

  it('excludes transactions outside the bucket range', () => {
    const outsideTransactions = [transaction(999, '2026-02-15')];

    expect(
      computeMetricForBucket(
        outsideTransactions,
        bucket,
        'income',
        outsideTransactions,
      ),
    ).toBe(0);
  });
});
