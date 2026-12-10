import { describe, expect, it } from 'vitest';

import { maskNationalId } from '#features/csv-import/model/anonymization/masker/mask-national-id';

describe('maskNationalId', () => {
  it('keeps the three-character prefix and masks the rest', () => {
    expect(maskNationalId('ABC123456')).toBe('ABC ••••••');
  });
});
