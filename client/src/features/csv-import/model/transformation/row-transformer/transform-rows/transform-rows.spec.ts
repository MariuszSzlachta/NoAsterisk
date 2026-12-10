import { describe, expect, it } from 'vitest';

import { transformRows } from '#features/csv-import/model/transformation/row-transformer/transform-rows';

describe('transformRows', () => {
  it('marks parsed dates outside the supported year range as warnings', () => {
    const rows = transformRows(
      [{ Date: '2031-01-02', Title: 'Synthetic item', Amount: '10.00' }],
      { Date: 'date', Title: 'title', Amount: 'amount' },
    );

    expect(rows[0]?.status).toBe('warning');
    expect(rows[0]?.statusReason).toContain('out of supported range');
  });
});
