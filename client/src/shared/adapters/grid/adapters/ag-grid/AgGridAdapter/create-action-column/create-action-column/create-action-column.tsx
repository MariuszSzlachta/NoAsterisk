import type { ColDef, ICellRendererParams } from 'ag-grid-community';

import { RowActionsCell } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/row-actions-cell/row-actions-cell';
import type { RowAction } from '#shared/adapters/grid/ports/types';

export const createActionColumn = <TRow,>(
  rowActions:
    | readonly RowAction<TRow>[]
    | ((row: TRow) => readonly RowAction<TRow>[]),
): ColDef<TRow> => ({
  colId: 'actions',
  headerName: '',
  width: 48,
  maxWidth: 48,
  sortable: false,
  suppressNavigable: true,
  cellRenderer: (params: ICellRendererParams<TRow>) => {
    if (!params.data) {
      return null;
    }

    return <RowActionsCell data={params.data} actions={rowActions} />;
  },
});
