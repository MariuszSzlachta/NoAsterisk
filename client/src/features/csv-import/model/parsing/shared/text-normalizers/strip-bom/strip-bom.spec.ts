import { describe, expect, it } from 'vitest';

import { stripBom } from '#features/csv-import/model/parsing/shared/text-normalizers/strip-bom';

describe('stripBom', () => {
  it('removes a byte order mark at the beginning of text', () => {
    expect(stripBom('\uFEFFamount,description')).toBe('amount,description');
  });

  it('preserves text without a byte order mark', () => {
    expect(stripBom('amount,description')).toBe('amount,description');
  });

  it('preserves a byte order mark that appears after the first character', () => {
    expect(stripBom('a\uFEFFb')).toBe('a\uFEFFb');
  });
});
