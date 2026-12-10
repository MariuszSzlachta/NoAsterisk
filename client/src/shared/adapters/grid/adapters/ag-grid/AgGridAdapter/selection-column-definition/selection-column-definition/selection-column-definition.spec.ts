import { describe, expect, it } from 'vitest';

import { SELECTION_COL_DEF } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/selection-column-definition/selection-column-definition';

describe('SELECTION_COL_DEF', () => {
  it('keeps the selection column compact', () => {
    expect(SELECTION_COL_DEF).toEqual({
      width: 42,
      maxWidth: 42,
      minWidth: 42,
    });
  });
});
