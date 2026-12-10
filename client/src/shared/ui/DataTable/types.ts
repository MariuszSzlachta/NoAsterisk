import type { ReactNode } from 'react';

export interface DataTableColumn<TRow> {
  readonly key: string;
  readonly header: string;
  readonly render?: (row: TRow, index: number) => ReactNode;
  readonly className?: string;
}

export interface DataTableProps<TRow> {
  readonly columns: readonly DataTableColumn<TRow>[];
  readonly data: readonly TRow[];
  readonly rowKey: (row: TRow, index: number) => string;
  readonly selectable?: boolean;
  readonly selectedKeys?: ReadonlySet<string>;
  readonly onSelectionChange?: (keys: Set<string>) => void;
  readonly className?: string;
}
