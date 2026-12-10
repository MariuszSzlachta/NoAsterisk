import { describe, expect, it } from 'vitest';

import { maskPesel } from '#features/csv-import/model/anonymization/masker/mask-pesel';

describe('maskPesel', () => {
  it('keeps two leading and two trailing digits after normalization', () => {
    expect(maskPesel('12 345678 90')).toBe('12•••••••90');
  });
});
