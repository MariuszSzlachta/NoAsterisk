import { describe, expect, it } from 'vitest';

import { createNumericParser } from '#features/csv-import/model/parsing/date-parser/formats/create-numeric-parser';
import { NUMERIC_FORMATS } from '#features/csv-import/model/parsing/date-parser/formats/numeric-formats';

describe('createNumericParser', () => {
  it('extracts year, month and day according to the format groups', () => {
    const definition = NUMERIC_FORMATS.find(
      ({ format }) => format === 'DD.MM.YYYY',
    );

    if (definition === undefined) {
      throw new Error('Expected the supported day-month-year format');
    }

    const match = definition.regex.exec('15.03.2026');
    if (match === null) {
      throw new Error('Expected the synthetic date to match its format');
    }

    expect(createNumericParser(definition).parse(match)).toEqual({
      year: 2026,
      month: 3,
      day: 15,
    });
  });
});
