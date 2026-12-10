import { describe, expect, it } from 'vitest';

import { ALL_FORMATS } from '#features/csv-import/model/parsing/date-parser/formats/all-formats';

describe('ALL_FORMATS', () => {
  it('includes numeric and month-name parsers', () => {
    expect(ALL_FORMATS.map(({ format }) => format)).toContain('YYYY-MM-DD');
    expect(ALL_FORMATS.map(({ format }) => format)).toContain('DD-MMM-YYYY');
  });
});
