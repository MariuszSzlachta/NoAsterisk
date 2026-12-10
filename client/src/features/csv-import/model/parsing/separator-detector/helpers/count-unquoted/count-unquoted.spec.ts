import { describe, expect, it } from 'vitest';

import { countUnquoted } from '#features/csv-import/model/parsing/separator-detector/helpers/count-unquoted';

describe('countUnquoted', () => {
  it('ignores candidate separators inside quoted fields', () => {
    expect(countUnquoted('date,"memo, with separator",amount', ',')).toBe(2);
  });
});
