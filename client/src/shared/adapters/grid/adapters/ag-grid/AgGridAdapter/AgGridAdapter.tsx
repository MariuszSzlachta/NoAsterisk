import { useCallback, useMemo } from 'react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';

import { budgetTheme } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/budget-theme';
import { createActionColumn } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/create-action-column';
import { ROW_SELECTION_CONFIG } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/row-selection-config';
import { SELECTION_COL_DEF } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/selection-column-definition';
import { useCustomPagination } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/use-custom-pagination';
import { useAgGrid } from '#shared/adapters/grid/adapters/ag-grid/useAgGrid';
import type { DataGridProps } from '#shared/adapters/grid/ports/types';
import { PaginationBar } from '#shared/ui/PaginationBar';

ModuleRegistry.registerModules([AllCommunityModule]);

export const AgGridAdapter = <TRow,>({
  rows,
  columns,
  getRowId,
  onCellEdit,
  onCellClick,
  sorting,
  onSortChange,
  pageSize,
  paginationMode = 'builtin',
  rowSelection,
  onSelectionChange,
  loading,
  rowHeight,
  rowActions,
  getRowClass,
}: DataGridProps<TRow>): React.JSX.Element => {
  const {
    currentPage,
    customPageSize,
    isCustomPagination,
    totalRows,
    totalPages,
    displayRows,
    handlePageChange,
    handlePageSizeChange,
  } = useCustomPagination({ rows, pageSize, paginationMode });

  const {
    columnDefs,
    handleGridReady,
    handleCellValueChanged,
    handleSortChanged,
    handleSelectionChanged,
  } = useAgGrid({
    columns,
    getRowId,
    sorting,
    onCellEdit,
    onSortChange,
    onSelectionChange,
  });

  const allColumnDefs = useMemo(
    () =>
      rowActions === undefined
        ? [...columnDefs]
        : [...columnDefs, createActionColumn(rowActions)],
    [columnDefs, rowActions],
  );
  const gridRows = useMemo(() => [...displayRows], [displayRows]);
  const handleGetRowId = useCallback(
    (params: { readonly data: TRow }): string => getRowId(params.data),
    [getRowId],
  );
  const handleGetRowClass = useMemo(
    () =>
      getRowClass === undefined
        ? undefined
        : (params: { readonly data: TRow | undefined }): string | undefined =>
            params.data === undefined ? undefined : getRowClass(params.data),
    [getRowClass],
  );
  const handleCellClicked = useMemo(
    () =>
      onCellClick === undefined
        ? undefined
        : (params: {
            readonly data: TRow | undefined;
            readonly colDef: { readonly field?: string };
          }): void => {
            if (params.data && params.colDef.field) {
              onCellClick(params.data, params.colDef.field);
            }
          },
    [onCellClick],
  );

  return (
    <div className="h-full w-full">
      <AgGridReact<TRow>
        theme={budgetTheme}
        rowData={gridRows}
        columnDefs={allColumnDefs}
        getRowId={handleGetRowId}
        onGridReady={handleGridReady}
        onCellValueChanged={handleCellValueChanged}
        onSortChanged={handleSortChanged}
        onSelectionChanged={handleSelectionChanged}
        rowSelection={
          rowSelection === undefined
            ? undefined
            : ROW_SELECTION_CONFIG[rowSelection]
        }
        selectionColumnDef={rowSelection ? SELECTION_COL_DEF : undefined}
        loading={loading}
        domLayout="autoHeight"
        pagination={!isCustomPagination && pageSize !== undefined}
        paginationPageSize={!isCustomPagination ? pageSize : undefined}
        rowHeight={rowHeight}
        getRowClass={handleGetRowClass}
        onCellClicked={handleCellClicked}
      />
      {isCustomPagination && totalRows > 0 && (
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalRows={totalRows}
          pageSize={customPageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
};
