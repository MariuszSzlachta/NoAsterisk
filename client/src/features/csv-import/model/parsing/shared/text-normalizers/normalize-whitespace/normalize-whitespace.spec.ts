import { describe, expect, it } from 'vitest';

import { normalizeWhitespace } from '#features/csv-import/model/parsing/shared/text-normalizers/normalize-whitespace';

describe('normalizeWhitespace', () => {
  it('trims surrounding whitespace and normalizes non-breaking spaces', () => {
    expect(normalizeWhitespace('  synthetic\u00a0value  ')).toBe(
      'synthetic value',
    );
  });
});
