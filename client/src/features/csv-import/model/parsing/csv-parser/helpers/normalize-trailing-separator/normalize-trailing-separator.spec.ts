import { describe, expect, it } from 'vitest';

import { normalizeTrailingSeparator } from '#features/csv-import/model/parsing/csv-parser/helpers/normalize-trailing-separator';

describe('normalizeTrailingSeparator', () => {
  it('removes a consistently empty trailing separator from headers and rows', () => {
    const headers = ['date', 'amount', ''];
    const dataRows: readonly (readonly string[])[] = [
      ['2026-01-01', '12.00', ''],
      ['2026-01-02', '15.00', ''],
    ];

    expect(normalizeTrailingSeparator(headers, dataRows)).toEqual({
      headers: ['date', 'amount'],
      dataRows: [
        ['2026-01-01', '12.00'],
        ['2026-01-02', '15.00'],
      ],
    });
  });

  it('keeps columns when trailing empties are inconsistent across rows', () => {
    const headers = ['date', 'amount', ''];
    const dataRows: readonly (readonly string[])[] = [
      ['2026-01-01', '12.00', ''],
      ['2026-01-02', '15.00', 'memo'],
    ];

    expect(normalizeTrailingSeparator(headers, dataRows)).toEqual({
      headers,
      dataRows,
    });
  });
});
