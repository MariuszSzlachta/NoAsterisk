import type {
  TransactionFilters,
  TransactionSort,
} from '#features/transactions/model/types';

export interface ParsedTransactionFilters {
  readonly filters: TransactionFilters;
  readonly sort: TransactionSort;
}
