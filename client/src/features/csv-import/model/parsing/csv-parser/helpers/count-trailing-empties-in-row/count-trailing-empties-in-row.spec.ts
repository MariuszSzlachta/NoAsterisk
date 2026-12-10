import { describe, expect, it } from 'vitest';

import { countTrailingEmptiesInRow } from '#features/csv-import/model/parsing/csv-parser/helpers/count-trailing-empties-in-row';

describe('countTrailingEmptiesInRow', () => {
  it('counts empty cells after the final populated cell', () => {
    expect(countTrailingEmptiesInRow(['memo', '', ''])).toBe(2);
  });

  it('counts every cell when the row is empty', () => {
    expect(countTrailingEmptiesInRow(['', '', ''])).toBe(3);
  });
});
