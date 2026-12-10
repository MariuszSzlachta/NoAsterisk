import type { StoredTransaction } from '#model/transaction/types';

import type { Bucket } from '#features/analytics/model/buckets';
import type { MetricType } from '#features/analytics/model/types';

export const computeMetricForBucket = (
  transactions: readonly StoredTransaction[],
  bucket: Bucket,
  metric: MetricType,
  allTransactions: readonly StoredTransaction[],
): number => {
  const inBucket = transactions.filter(
    (transaction) =>
      transaction.date >= bucket.start && transaction.date <= bucket.end,
  );

  switch (metric) {
    case 'income':
      return inBucket
        .filter((transaction) => transaction.amount > 0)
        .reduce((sum, transaction) => sum + transaction.amount, 0);
    case 'expenses':
      return Math.abs(
        inBucket
          .filter((transaction) => transaction.amount < 0)
          .reduce((sum, transaction) => sum + transaction.amount, 0),
      );
    case 'savings': {
      const income = inBucket
        .filter((transaction) => transaction.amount > 0)
        .reduce((sum, transaction) => sum + transaction.amount, 0);
      const expenses = Math.abs(
        inBucket
          .filter((transaction) => transaction.amount < 0)
          .reduce((sum, transaction) => sum + transaction.amount, 0),
      );
      return income - expenses;
    }
    case 'balance':
      return allTransactions
        .filter((transaction) => transaction.date <= bucket.end)
        .reduce((sum, transaction) => sum + transaction.amount, 0);
  }
};
