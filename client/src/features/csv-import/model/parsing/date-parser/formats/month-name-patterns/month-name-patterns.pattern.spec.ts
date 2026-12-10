import { describe, expect, it } from 'vitest';

import { MONTH_NAME_PATTERNS } from '#features/csv-import/model/parsing/date-parser/formats/month-name-patterns';

describe('MONTH_NAME_PATTERNS', () => {
  it('does match hyphenated abbreviated month dates', () => {
    expect(
      MONTH_NAME_PATTERNS.dayMonthAbbreviationYear.test('01-Jan-2024'),
    ).toBe(true);
    expect(MONTH_NAME_PATTERNS.dayMonthAbbreviationYear.test('01-1-2024')).toBe(
      false,
    );
  });

  it('does match spaced month dates with one or two digit days', () => {
    expect(MONTH_NAME_PATTERNS.dayMonthYear.test('1 Jan 2024')).toBe(true);
    expect(MONTH_NAME_PATTERNS.dayMonthYear.test('31 January 2024')).toBe(true);
    expect(MONTH_NAME_PATTERNS.dayMonthYear.test('Jan 31 2024')).toBe(false);
  });
});
