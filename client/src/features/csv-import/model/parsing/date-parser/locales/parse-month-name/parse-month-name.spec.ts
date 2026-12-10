import { describe, expect, it } from 'vitest';

import { MONTH_NAME_FORMATS } from '#features/csv-import/model/parsing/date-parser/formats/month-name-formats';
import { parseMonthName } from '#features/csv-import/model/parsing/date-parser/locales/parse-month-name';

describe('parseMonthName', () => {
  it('resolves a supported month name to a numeric date', () => {
    const format = MONTH_NAME_FORMATS.find(
      ({ format: name }) => name === 'DD-MMM-YYYY',
    );

    if (format === undefined) {
      throw new Error('Expected the supported abbreviated month format');
    }

    const match = format.regex.exec('15-Mar-2026');
    if (match === null) {
      throw new Error('Expected the synthetic date to match its format');
    }

    expect(parseMonthName(match)).toEqual({ year: 2026, month: 3, day: 15 });
  });
});
