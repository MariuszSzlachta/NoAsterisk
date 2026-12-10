import type { StoredTransaction } from '#model/transaction/types';

import type { MetricType } from '#features/analytics/model/types';

export const computeMetricForPeriod = (
  transactions: readonly StoredTransaction[],
  allTransactions: readonly StoredTransaction[],
  rangeEnd: string,
  metric: MetricType,
): number => {
  switch (metric) {
    case 'income':
      return transactions
        .filter((transaction) => transaction.amount > 0)
        .reduce((sum, transaction) => sum + transaction.amount, 0);
    case 'expenses':
      return Math.abs(
        transactions
          .filter((transaction) => transaction.amount < 0)
          .reduce((sum, transaction) => sum + transaction.amount, 0),
      );
    case 'savings': {
      const income = transactions
        .filter((transaction) => transaction.amount > 0)
        .reduce((sum, transaction) => sum + transaction.amount, 0);
      const expenses = Math.abs(
        transactions
          .filter((transaction) => transaction.amount < 0)
          .reduce((sum, transaction) => sum + transaction.amount, 0),
      );
      return income - expenses;
    }
    case 'balance':
      return allTransactions
        .filter((transaction) => transaction.date <= rangeEnd)
        .reduce((sum, transaction) => sum + transaction.amount, 0);
  }
};
