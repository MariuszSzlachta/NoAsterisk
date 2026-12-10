import { describe, expect, it } from 'vitest';

import { isHeaderLine } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/is-header-line';

describe('isHeaderLine', () => {
  it('recognizes headers with multiple transaction keywords', () => {
    expect(isHeaderLine('Date;Description;Amount;Balance', ';')).toBe(true);
    expect(isHeaderLine('#Date;Description;Amount;Balance', ';')).toBe(true);
  });

  it('rejects date rows, short lines and lines with too few keywords', () => {
    expect(isHeaderLine('2025-01-02;Description;Amount;Balance', ';')).toBe(
      false,
    );
    expect(isHeaderLine('Date;Amount', ';')).toBe(false);
    expect(isHeaderLine('note;other;fields;here', ';')).toBe(false);
  });
});
