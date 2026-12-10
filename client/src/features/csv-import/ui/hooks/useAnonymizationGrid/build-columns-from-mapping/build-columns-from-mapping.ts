import type {
  ColumnMapping,
  DomainField,
} from '#features/csv-import/model/types';
import type { CellRendererMap } from '#features/csv-import/ui/hooks/useAnonymizationGrid/cell-renderer-map';
import { COLUMN_MIN_WIDTHS } from '#features/csv-import/ui/hooks/useAnonymizationGrid/column-min-widths';
import { COLUMN_WIDTHS } from '#features/csv-import/ui/hooks/useAnonymizationGrid/column-widths';
import { DOMAIN_FIELD_HEADER_I18N } from '#features/csv-import/ui/hooks/useAnonymizationGrid/domain-field-header-i18n';
import { DOMAIN_FIELD_TO_GRID_FIELD } from '#features/csv-import/ui/hooks/useAnonymizationGrid/domain-field-to-grid-field';
import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';
import type { GridColumn } from '#shared/adapters/grid';

export const buildColumnsFromMapping = (
  columnMapping: ColumnMapping,
  t: (key: string) => string,
  cellRenderers?: CellRendererMap,
): readonly GridColumn<AnonymizationGridRow>[] =>
  Object.values(columnMapping)
    .filter((field): field is DomainField => field !== undefined)
    .filter((field, idx, arr) => arr.indexOf(field) === idx)
    .reduce<readonly GridColumn<AnonymizationGridRow>[]>((cols, field) => {
      const gridField = DOMAIN_FIELD_TO_GRID_FIELD[field];
      if (!gridField) {
        return cols;
      }

      return [
        ...cols,
        {
          field: gridField,
          headerName: t(DOMAIN_FIELD_HEADER_I18N[field]),
          sortable: true,
          ...(COLUMN_WIDTHS[field]
            ? { width: COLUMN_WIDTHS[field] }
            : { flex: 1 }),
          ...(COLUMN_MIN_WIDTHS[field]
            ? { minWidth: COLUMN_MIN_WIDTHS[field] }
            : {}),
          ...(cellRenderers?.[field]
            ? { cellRenderer: cellRenderers[field] }
            : {}),
        },
      ];
    }, []);
