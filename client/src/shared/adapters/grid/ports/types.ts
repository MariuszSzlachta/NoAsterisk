import type { ReactNode } from 'react';

export interface GridColumn<TRow> {
  readonly field: Extract<keyof TRow, string>;
  readonly headerName: string;
  readonly editable?: boolean;
  readonly sortable?: boolean;
  readonly width?: number;
  readonly minWidth?: number;
  readonly flex?: number;
  readonly cellRenderer?: (params: CellRendererParams<TRow>) => ReactNode;
  readonly comparator?: (
    valueA: TRow[Extract<keyof TRow, string>],
    valueB: TRow[Extract<keyof TRow, string>],
    rowA: TRow,
    rowB: TRow,
  ) => number;
}

export interface CellRendererParams<TRow> {
  readonly value: TRow[Extract<keyof TRow, string>];
  readonly data: TRow;
  readonly rowIndex: number | null;
}

export interface RowAction<TRow> {
  readonly label: string;
  readonly icon?: ReactNode;
  readonly onClick: (row: TRow) => void;
  readonly variant?: 'default' | 'danger';
  readonly disabled?: boolean;
}

export interface GridSortConfig {
  readonly field: string;
  readonly direction: 'asc' | 'desc';
}

export interface DataGridProps<TRow> {
  readonly rows: readonly TRow[];
  readonly columns: readonly GridColumn<TRow>[];
  readonly getRowId: (row: TRow) => string;
  readonly onCellEdit?: (
    rowId: string,
    field: string,
    value: TRow[Extract<keyof TRow, string>],
  ) => void;
  readonly onCellClick?: (row: TRow, field: string) => void;
  readonly sorting?: GridSortConfig;
  readonly onSortChange?: (sort: GridSortConfig | undefined) => void;
  readonly pageSize?: number;
  readonly paginationMode?: 'builtin' | 'custom';
  readonly rowSelection?: 'single' | 'multiple';
  readonly onSelectionChange?: (selectedIds: readonly string[]) => void;
  readonly loading?: boolean;
  readonly rowHeight?: number;
  readonly rowActions?:
    | readonly RowAction<TRow>[]
    | ((row: TRow) => readonly RowAction<TRow>[]);
  readonly getRowClass?: (row: TRow) => string | undefined;
}
