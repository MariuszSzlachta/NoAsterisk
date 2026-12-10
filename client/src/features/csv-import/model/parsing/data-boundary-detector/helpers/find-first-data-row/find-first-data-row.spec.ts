import { describe, expect, it } from 'vitest';

import { findFirstDataRow } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/find-first-data-row';

describe('findFirstDataRow', () => {
  it('finds the first date-anchored row after metadata and a header', () => {
    expect(
      findFirstDataRow(
        [
          'Example Bank',
          'Date;Description;Amount;Balance',
          '2025-01-02;Shop one;-10;90',
          '2025-01-03;Shop two;-5;85',
        ],
        ';',
      ),
    ).toBe(2);
  });

  it('returns -1 when no line contains a data date', () => {
    expect(findFirstDataRow(['metadata', 'Date;Description;Amount'], ';')).toBe(
      -1,
    );
  });
});
