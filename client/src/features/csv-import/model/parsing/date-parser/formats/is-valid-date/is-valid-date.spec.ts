import { describe, expect, it } from 'vitest';

import { isValidDate } from '#features/csv-import/model/parsing/date-parser/formats/is-valid-date';

describe('isValidDate', () => {
  it('accepts a leap day only in a leap year', () => {
    expect(isValidDate(2024, 2, 29)).toBe(true);
    expect(isValidDate(2025, 2, 29)).toBe(false);
  });

  it('rejects values outside calendar month and day ranges', () => {
    expect(isValidDate(2026, 13, 1)).toBe(false);
    expect(isValidDate(2026, 4, 31)).toBe(false);
  });
});
