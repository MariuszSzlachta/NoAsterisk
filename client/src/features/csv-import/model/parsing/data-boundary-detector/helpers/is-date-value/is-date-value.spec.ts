import { describe, expect, it } from 'vitest';

import { isDateValue } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/is-date-value';

describe('isDateValue', () => {
  it('accepts a valid date within the supported year range', () => {
    expect(isDateValue('2024-06-15')).toBe(true);
  });

  it('trims whitespace and surrounding quotes before parsing', () => {
    expect(isDateValue('  "2024-06-15"  ')).toBe(true);
  });

  it('rejects invalid date values', () => {
    expect(isDateValue('2024-02-30')).toBe(false);
    expect(isDateValue('not a date')).toBe(false);
  });

  it('rejects dates outside the supported year range', () => {
    expect(isDateValue('1899-12-31')).toBe(false);
    expect(isDateValue('2100-01-01')).toBe(false);
  });
});
