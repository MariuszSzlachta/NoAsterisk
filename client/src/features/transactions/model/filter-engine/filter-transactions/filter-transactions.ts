import type {
  TransactionFilters,
  TransactionViewModel,
} from '#features/transactions/model/types';

export const filterTransactions = (
  rows: ReadonlyArray<TransactionViewModel>,
  filters: TransactionFilters,
): ReadonlyArray<TransactionViewModel> => {
  const searchTerm = filters.search?.toLowerCase();

  return rows.filter((row) => {
    if (filters.type && row.type !== filters.type) {
      return false;
    }

    if (filters.categoryId && row.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.dateFrom && row.date < filters.dateFrom) {
      return false;
    }

    if (filters.dateTo && row.date > filters.dateTo) {
      return false;
    }

    return (
      searchTerm === undefined ||
      row.merchant.toLowerCase().includes(searchTerm) ||
      row.description.toLowerCase().includes(searchTerm)
    );
  });
};
