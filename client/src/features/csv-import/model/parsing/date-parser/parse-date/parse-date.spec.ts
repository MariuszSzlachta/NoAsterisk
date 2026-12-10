import { describe, expect, it } from 'vitest';

import { parseDate } from '#features/csv-import/model/parsing/date-parser/parse-date';
import type { DateFormat } from '#features/csv-import/model/parsing/types/date-format';

describe('parseDate', () => {
  it('parses values according to the requested format', () => {
    const format: DateFormat = 'DD.MM.YYYY';

    expect(parseDate('15.03.2026', format)).toBe('2026-03-15');
  });

  it('returns null when the value does not match the format or is invalid', () => {
    expect(parseDate('2026-03-15', 'DD.MM.YYYY')).toBeNull();
    expect(parseDate('31.02.2026', 'DD.MM.YYYY')).toBeNull();
  });
});
