import type {
  TransactionStats,
  TransactionViewModel,
} from '#features/transactions/model/types';

export const computeStats = (
  rows: ReadonlyArray<TransactionViewModel>,
): TransactionStats => {
  const totals = rows.reduce(
    (current, row) => ({
      uncategorizedCount: current.uncategorizedCount + (row.categoryId ? 0 : 1),
      expenseSum:
        current.expenseSum + (row.type === 'expense' ? row.amount : 0),
      incomeSum: current.incomeSum + (row.type === 'expense' ? 0 : row.amount),
    }),
    { uncategorizedCount: 0, expenseSum: 0, incomeSum: 0 },
  );

  return { totalCount: rows.length, ...totals };
};
