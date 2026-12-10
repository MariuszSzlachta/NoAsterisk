import { describe, expect, it } from 'vitest';

import { classifyHeader } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/classify-header';

describe('classifyHeader', () => {
  it('keeps a candidate that is a keyword header', () => {
    expect(
      classifyHeader(
        ['Date;Description;Amount;Balance', '2025-01-02;Shop one;-10;90'],
        0,
        ';',
      ),
    ).toBe(0);
  });

  it('searches earlier non-empty lines when the candidate is metadata', () => {
    expect(
      classifyHeader(
        [
          'Date;Description;Amount;Balance',
          'Export details',
          '2025-01-02;Shop one;-10;90',
        ],
        1,
        ';',
      ),
    ).toBe(0);
  });

  it('returns null when no candidate or earlier header exists', () => {
    expect(classifyHeader(['metadata', 'more metadata'], 1, ';')).toBeNull();
    expect(classifyHeader(['Date;Description;Amount;Balance'], null, ';')).toBe(
      null,
    );
  });
});
