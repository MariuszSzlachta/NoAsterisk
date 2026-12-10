import type {
  TransactionPage,
  TransactionViewModel,
} from '#features/transactions/model/types';

export const paginateTransactions = (
  rows: ReadonlyArray<TransactionViewModel>,
  page: number,
  pageSize: number,
  totalBeforeFilter: number,
): TransactionPage => {
  const totalFiltered = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = rows.slice(start, start + pageSize);

  return {
    items,
    total: totalBeforeFilter,
    totalFiltered,
    page: safePage,
    pageSize,
    totalPages,
  };
};
