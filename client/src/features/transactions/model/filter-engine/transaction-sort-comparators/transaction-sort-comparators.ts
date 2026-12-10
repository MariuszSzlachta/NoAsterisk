import type {
  TransactionSort,
  TransactionViewModel,
} from '#features/transactions/model/types';

export const TRANSACTION_SORT_COMPARATORS: Readonly<
  Record<
    TransactionSort['field'],
    (first: TransactionViewModel, second: TransactionViewModel) => number
  >
> = {
  date: (first, second) => {
    if (first.date < second.date) {
      return -1;
    }

    if (first.date > second.date) {
      return 1;
    }

    return 0;
  },
  amount: (first, second) => first.amount - second.amount,
  merchant: (first, second) =>
    first.merchant.localeCompare(second.merchant, 'pl'),
};
