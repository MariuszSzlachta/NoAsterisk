import { describe, expect, it } from 'vitest';

import { countTrailingEmpties } from '#features/csv-import/model/parsing/csv-parser/helpers/count-trailing-empties';

describe('countTrailingEmpties', () => {
  it('counts trailing empty cells after the final header', () => {
    expect(countTrailingEmpties(['date', 'amount', '', ''])).toBe(2);
  });

  it('returns zero when the final cell has a header', () => {
    expect(countTrailingEmpties(['date', 'amount'])).toBe(0);
  });
});
