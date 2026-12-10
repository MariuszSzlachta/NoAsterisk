export interface PaginationBarProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly totalRows: number;
  readonly pageSize: number;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (size: number) => void;
  readonly className?: string;
}
