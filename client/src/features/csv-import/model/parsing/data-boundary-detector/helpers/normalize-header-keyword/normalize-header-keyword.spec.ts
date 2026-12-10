import { describe, expect, it } from 'vitest';

import { normalizeHeaderKeyword } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/normalize-header-keyword';

describe('normalizeHeaderKeyword', () => {
  it('removes combining marks and lowercases text', () => {
    expect(normalizeHeaderKeyword('İşlem; Açıklama')).toBe('islem; acıklama');
  });

  it('applies Unicode compatibility normalization', () => {
    expect(normalizeHeaderKeyword('Ａmount')).toBe('amount');
  });
});
