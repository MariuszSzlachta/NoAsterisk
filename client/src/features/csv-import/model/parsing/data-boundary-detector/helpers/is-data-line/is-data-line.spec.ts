import { describe, expect, it } from 'vitest';

import { isDataLine } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/is-data-line';

describe('isDataLine', () => {
  it('recognizes rows with a date in either of the first two fields', () => {
    expect(isDataLine('2025-01-02;Shop one;-10;90', ';')).toBe(true);
    expect(isDataLine('entry-1;2025-01-02;Shop one;-10', ';')).toBe(true);
  });

  it('rejects blank, short and non-date rows', () => {
    expect(isDataLine('   ', ';')).toBe(false);
    expect(isDataLine('2025-01-02;Shop one', ';')).toBe(false);
    expect(isDataLine('Shop one;groceries;-10;90', ';')).toBe(false);
  });
});
