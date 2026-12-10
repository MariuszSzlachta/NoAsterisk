import { describe, expect, it } from 'vitest';

import { normalizedHeaderKeywords } from '#features/csv-import/model/parsing/data-boundary-detector/normalized-header-keywords';

describe('normalizedHeaderKeywords', () => {
  it('normalizes supported headers with diacritics before matching', () => {
    expect(normalizedHeaderKeywords).toContain('islem');
    expect(normalizedHeaderKeywords).toContain('acıklama');
  });
});
