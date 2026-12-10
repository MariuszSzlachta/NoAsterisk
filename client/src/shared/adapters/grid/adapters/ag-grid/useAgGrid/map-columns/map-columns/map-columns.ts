import type { ColDef } from 'ag-grid-community';

import { createAgGridComparator } from '#shared/adapters/grid/adapters/ag-grid/create-ag-grid-comparator';
import type { GridColumn } from '#shared/adapters/grid/ports/types';

export const mapColumns = <TRow>(
  columns: readonly GridColumn<TRow>[],
): readonly ColDef<TRow>[] => {
  return columns.map((col): ColDef<TRow> => {
    const colDef: ColDef<TRow> = {
      headerName: col.headerName,
      editable: col.editable ?? false,
      sortable: col.sortable ?? true,
      width: col.width,
      minWidth: col.minWidth,
      flex: col.flex,
      ...(col.comparator === undefined
        ? {}
        : { comparator: createAgGridComparator(col.field, col.comparator) }),
      ...(col.cellRenderer === undefined
        ? {}
        : {
            cellRenderer: (params: {
              readonly data: TRow | undefined;
              readonly rowIndex: number | null;
            }) => {
              if (params.data === null || params.data === undefined) {
                return null;
              }

              return col.cellRenderer?.({
                value: params.data[col.field],
                data: params.data,
                rowIndex: params.rowIndex,
              });
            },
          }),
    };

    // AG Grid's recursive ColDefField type cannot represent the simpler port field.
    // Define the field at runtime while keeping the adapter boundary typed.
    Object.defineProperty(colDef, 'field', {
      configurable: true,
      enumerable: true,
      value: col.field,
      writable: true,
    });

    return colDef;
  });
};
