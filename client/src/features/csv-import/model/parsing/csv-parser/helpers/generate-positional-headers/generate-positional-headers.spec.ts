import { describe, expect, it } from 'vitest';

import { generatePositionalHeaders } from '#features/csv-import/model/parsing/csv-parser/helpers/generate-positional-headers';

describe('generatePositionalHeaders', () => {
  it('keeps named columns trimmed and gives empty columns positional names', () => {
    expect(generatePositionalHeaders([' Date ', '', ' Amount '])).toEqual([
      'Date',
      'Column 2',
      'Amount',
    ]);
  });
});
