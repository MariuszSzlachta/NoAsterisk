import { describe, expect, it } from 'vitest';

import { isDateInRange } from '#features/csv-import/model/transformation/row-transformer/is-date-in-range';

describe('isDateInRange', () => {
  it('includes the supported boundary years', () => {
    expect(isDateInRange('2000-01-01')).toBe(true);
    expect(isDateInRange('2030-12-31')).toBe(true);
  });

  it('excludes years outside the supported range', () => {
    expect(isDateInRange('1999-12-31')).toBe(false);
    expect(isDateInRange('2031-01-01')).toBe(false);
  });
});
