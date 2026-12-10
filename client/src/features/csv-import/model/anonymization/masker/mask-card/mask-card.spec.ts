import { describe, expect, it } from 'vitest';

import { maskCard } from '#features/csv-import/model/anonymization/masker/mask-card';

describe('maskCard', () => {
  it('preserves only the first and last four digits of a full-length number', () => {
    expect(maskCard('1234 5678 9012')).toBe('1234 •••• •••• 9012');
  });

  it('uses the fallback layout for a short value', () => {
    expect(maskCard('1234567')).toBe('•••• •••• •••• 4567');
  });
});
