import { describe, expect, it } from 'vitest';

import { detectDataBoundaries } from '#features/csv-import/model/parsing/data-boundary-detector/detect-data-boundaries';

describe('detectDataBoundaries', () => {
  it('finds a header and the first data row after metadata', () => {
    const text = [
      'Example Bank',
      '',
      'Date;Description;Amount;Balance',
      '2025-01-02;Shop one;-10;90',
    ].join('\n');

    expect(detectDataBoundaries(text, ';')).toEqual({
      headerRow: 2,
      dataStartRow: 3,
      skipRows: 2,
      dataText: 'Date;Description;Amount;Balance\n2025-01-02;Shop one;-10;90',
      hasDateAnchoredRows: true,
    });
  });

  it('uses keyword fallback when no date-anchored row exists', () => {
    const result = detectDataBoundaries(
      'Account export\nDate;Description;Amount;Balance\nmetadata row',
      ';',
    );

    expect(result).toEqual({
      headerRow: 1,
      dataStartRow: 2,
      skipRows: 1,
      dataText: 'Date;Description;Amount;Balance\nmetadata row',
      hasDateAnchoredRows: false,
    });
  });
});
