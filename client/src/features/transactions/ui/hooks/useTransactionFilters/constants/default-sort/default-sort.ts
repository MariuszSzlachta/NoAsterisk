import type { TransactionSort } from '#features/transactions/model/types';

export const DEFAULT_SORT: TransactionSort = {
  field: 'date',
  direction: 'desc',
};
