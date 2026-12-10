import { TRANSACTION_SORT_COMPARATORS } from '#features/transactions/model/filter-engine/transaction-sort-comparators';
import type {
  TransactionSort,
  TransactionViewModel,
} from '#features/transactions/model/types';

export const sortTransactions = (
  rows: ReadonlyArray<TransactionViewModel>,
  sort: TransactionSort,
): ReadonlyArray<TransactionViewModel> => {
  const comparator = TRANSACTION_SORT_COMPARATORS[sort.field];
  const multiplier = sort.direction === 'asc' ? 1 : -1;

  return rows.toSorted(
    (first, second) => comparator(first, second) * multiplier,
  );
};
