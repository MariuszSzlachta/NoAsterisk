import type { RowSelectionOptions } from 'ag-grid-community';

export const ROW_SELECTION_CONFIG: Readonly<
  Record<'single' | 'multiple', RowSelectionOptions>
> = {
  single: { mode: 'singleRow' },
  multiple: { mode: 'multiRow' },
};
