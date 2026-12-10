import { useCallback, useMemo, useState } from 'react';

import type { UseCustomPaginationResult } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/use-custom-pagination/use-custom-pagination/types';

interface UseCustomPaginationInput<TRow> {
  readonly rows: readonly TRow[];
  readonly pageSize: number | undefined;
  readonly paginationMode: 'builtin' | 'custom';
}

export const useCustomPagination = <TRow>({
  rows,
  pageSize,
  paginationMode,
}: UseCustomPaginationInput<TRow>): UseCustomPaginationResult<TRow> => {
  const [currentPage, setCurrentPage] = useState(1);
  const [customPageSize, setCustomPageSize] = useState(pageSize ?? 50);

  const isCustomPagination =
    paginationMode === 'custom' && pageSize !== undefined;
  const totalRows = rows.length;
  const totalPages = isCustomPagination
    ? Math.max(1, Math.ceil(totalRows / customPageSize))
    : 1;
  const displayRows = useMemo(
    () =>
      isCustomPagination
        ? rows.slice(
            (currentPage - 1) * customPageSize,
            currentPage * customPageSize,
          )
        : rows,
    [rows, isCustomPagination, currentPage, customPageSize],
  );
  const handlePageChange = useCallback((page: number): void => {
    setCurrentPage(page);
  }, []);
  const handlePageSizeChange = useCallback((size: number): void => {
    setCustomPageSize(size);
    setCurrentPage(1);
  }, []);

  return {
    currentPage,
    customPageSize,
    isCustomPagination,
    totalRows,
    totalPages,
    displayRows,
    handlePageChange,
    handlePageSizeChange,
  };
};
