import { describe, expect, it } from 'vitest';

import { parseDateFlexible } from '#features/csv-import/model/parsing/date-parser/parse-date-flexible';

describe('parseDateFlexible', () => {
  it('parses a supported numeric or month-name date to ISO format', () => {
    expect(parseDateFlexible('2026-03-15')).toBe('2026-03-15');
    expect(parseDateFlexible('15-Mar-2026')).toBe('2026-03-15');
  });

  it('returns null for invalid or empty values', () => {
    expect(parseDateFlexible('2026-02-29')).toBeNull();
    expect(parseDateFlexible('  ')).toBeNull();
  });
});
