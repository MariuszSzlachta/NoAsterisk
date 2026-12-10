import type { ColDef, GridReadyEvent } from 'ag-grid-community';

export interface UseAgGridResult<TRow> {
  readonly columnDefs: readonly ColDef<TRow>[];
  readonly handleGridReady: (event: GridReadyEvent<TRow>) => void;
  readonly handleCellValueChanged: (event: CellEditEvent<TRow>) => void;
  readonly handleSortChanged: (event: SortChangedInput) => void;
  readonly handleSelectionChanged: (event: {
    readonly api: { readonly getSelectedRows: () => readonly TRow[] };
  }) => void;
}

export interface CellEditEvent<TRow> {
  readonly data: TRow | undefined;
  readonly colDef: { readonly field?: string };
}

export interface SortChangedInput {
  readonly api: {
    readonly getColumnState: () => ReadonlyArray<{
      readonly colId: string;
      readonly sort?: 'asc' | 'desc' | null;
    }>;
  };
}
