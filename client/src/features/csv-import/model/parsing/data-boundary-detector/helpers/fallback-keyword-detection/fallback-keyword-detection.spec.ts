import { describe, expect, it } from 'vitest';

import { fallbackKeywordDetection } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/fallback-keyword-detection';

describe('fallbackKeywordDetection', () => {
  it('selects the line with the strongest header keywords', () => {
    expect(
      fallbackKeywordDetection(
        [
          'Export metadata',
          'Date;Description;Amount;Balance',
          '2025-01-02;Shop one;-10;90',
        ],
        ';',
      ),
    ).toEqual({
      headerRow: 1,
      dataStartRow: 2,
      skipRows: 1,
      dataText: 'Date;Description;Amount;Balance\n2025-01-02;Shop one;-10;90',
      hasDateAnchoredRows: false,
    });
  });

  it('uses the first row when all rows have too few columns', () => {
    expect(fallbackKeywordDetection(['metadata', 'note'], ';')).toEqual({
      headerRow: 0,
      dataStartRow: 1,
      skipRows: 0,
      dataText: 'metadata\nnote',
      hasDateAnchoredRows: false,
    });
  });
});
