import { useCallback, useEffect, useMemo, useState } from 'react';
import { type GridApi, type GridReadyEvent } from 'ag-grid-community';

import { mapColumns } from '#shared/adapters/grid/adapters/ag-grid/useAgGrid/map-columns/map-columns';
import type {
  CellEditEvent,
  SortChangedInput,
  UseAgGridResult,
} from '#shared/adapters/grid/adapters/ag-grid/useAgGrid/types';
import type { DataGridProps } from '#shared/adapters/grid/ports/types';

export const useAgGrid = <TRow>({
  columns,
  getRowId,
  sorting,
  onCellEdit,
  onSortChange,
  onSelectionChange,
}: Pick<
  DataGridProps<TRow>,
  | 'columns'
  | 'getRowId'
  | 'sorting'
  | 'onCellEdit'
  | 'onSortChange'
  | 'onSelectionChange'
>): UseAgGridResult<TRow> => {
  const [gridApi, setGridApi] = useState<GridApi<TRow>>();
  const columnDefs = useMemo(() => mapColumns(columns), [columns]);

  const handleGridReady = useCallback((event: GridReadyEvent<TRow>): void => {
    setGridApi(event.api);
  }, []);

  useEffect(() => {
    if (gridApi === undefined) {
      return;
    }

    if (sorting) {
      gridApi.applyColumnState({
        state: [{ colId: sorting.field, sort: sorting.direction }],
        defaultState: { sort: null },
      });
    } else {
      gridApi.applyColumnState({ defaultState: { sort: null } });
    }
  }, [gridApi, sorting]);

  const handleCellValueChanged = useCallback(
    (event: CellEditEvent<TRow>): void => {
      if (!onCellEdit || !event.data) {
        return;
      }

      const field = event.colDef.field;
      const column = columns.find((candidate) => candidate.field === field);
      if (column) {
        onCellEdit(
          getRowId(event.data),
          column.field,
          event.data[column.field],
        );
      }
    },
    [columns, onCellEdit, getRowId],
  );

  const handleSortChanged = useCallback(
    (event: SortChangedInput): void => {
      if (!onSortChange) {
        return;
      }

      const sortModel = event.api.getColumnState().find((c) => c.sort);
      if (sortModel?.colId && sortModel.sort) {
        onSortChange({
          field: sortModel.colId,
          direction: sortModel.sort,
        });
      } else {
        onSortChange(undefined);
      }
    },
    [onSortChange],
  );

  const handleSelectionChanged = useCallback(
    (event: {
      readonly api: { readonly getSelectedRows: () => readonly TRow[] };
    }): void => {
      if (!onSelectionChange) {
        return;
      }

      onSelectionChange(event.api.getSelectedRows().map(getRowId));
    },
    [onSelectionChange, getRowId],
  );

  return {
    columnDefs,
    handleGridReady,
    handleCellValueChanged,
    handleSortChanged,
    handleSelectionChanged,
  };
};
