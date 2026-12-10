import { describe, expect, it } from 'vitest';

import { countReplacementChars } from '#features/csv-import/model/parsing/encoding-detector/helpers/count-replacement-chars';

describe('countReplacementChars', () => {
  it('counts replacement characters without counting other text', () => {
    expect(countReplacementChars('safe � text ��')).toBe(3);
  });
});
