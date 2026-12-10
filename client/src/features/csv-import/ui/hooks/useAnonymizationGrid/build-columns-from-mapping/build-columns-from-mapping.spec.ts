import { describe, expect, it } from 'vitest';

import { buildColumnsFromMapping } from '#features/csv-import/ui/hooks/useAnonymizationGrid/build-columns-from-mapping/build-columns-from-mapping';
import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';
import type { CellRendererParams } from '#shared/adapters/grid';

describe('buildColumnsFromMapping', () => {
  it('builds unique grid columns for supported mapped fields', () => {
    const columns = buildColumnsFromMapping(
      {
        bookingDate: 'date',
        duplicateDate: 'date',
        memo: 'title',
        unsupportedDebit: 'debit',
      },
      (key) => key,
    );

    expect(columns).toEqual([
      {
        field: 'date',
        headerName: 'import.mapping.headers.date',
        sortable: true,
        width: 100,
      },
      {
        field: 'title',
        headerName: 'import.mapping.headers.title',
        sortable: true,
        flex: 1,
        minWidth: 400,
      },
    ]);
  });

  it('uses a supplied cell renderer for its mapped field', () => {
    const renderTitle = (
      params: CellRendererParams<AnonymizationGridRow>,
    ): string => String(params.value);

    const columns = buildColumnsFromMapping({ memo: 'title' }, (key) => key, {
      title: renderTitle,
    });

    expect(columns[0]?.cellRenderer).toBe(renderTitle);
  });
});
