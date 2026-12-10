export interface UseCustomPaginationResult<TRow> {
  readonly currentPage: number;
  readonly customPageSize: number;
  readonly isCustomPagination: boolean;
  readonly totalRows: number;
  readonly totalPages: number;
  readonly displayRows: readonly TRow[];
  readonly handlePageChange: (page: number) => void;
  readonly handlePageSizeChange: (size: number) => void;
}
