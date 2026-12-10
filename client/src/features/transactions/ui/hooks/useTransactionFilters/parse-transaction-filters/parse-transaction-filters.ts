import type {
  TransactionFilters,
  TransactionSort,
  TransactionSortField,
  TransactionType,
} from '#features/transactions/model/types';

export const parseTransactionFilters = (
  params: URLSearchParams,
): { readonly filters: TransactionFilters; readonly sort: TransactionSort } => {
  const rawType = params.get('type');
  const type: TransactionType | undefined =
    rawType === 'income' || rawType === 'expense' ? rawType : undefined;
  const rawSortField = params.get('sortBy');
  const field: TransactionSortField =
    rawSortField === 'date' ||
    rawSortField === 'amount' ||
    rawSortField === 'merchant'
      ? rawSortField
      : 'date';
  const rawDirection = params.get('sortDir');
  const direction =
    rawDirection === 'asc' || rawDirection === 'desc' ? rawDirection : 'desc';

  return {
    filters: {
      type,
      categoryId: params.get('categoryId') ?? undefined,
      dateFrom: params.get('dateFrom') ?? undefined,
      dateTo: params.get('dateTo') ?? undefined,
      search: params.get('search') ?? undefined,
    },
    sort: { field, direction },
  };
};
