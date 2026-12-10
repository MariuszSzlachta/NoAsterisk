import { describe, expect, it } from 'vitest';

import { maskBirthDate } from '#features/csv-import/model/anonymization/masker/mask-birth-date';

describe('maskBirthDate', () => {
  it('replaces every supplied date with the fixed date mask', () => {
    expect(maskBirthDate('2000-01-02')).toBe('ur. ••.••.••••');
  });
});
