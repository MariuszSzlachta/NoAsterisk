import { describe, expect, it } from 'vitest';

import { getRateColor } from '#features/dashboard-widgets/model/transformers/get-rate-color';

describe('getRateColor', () => {
  it.each([
    [20, 'var(--income)'],
    [10, 'var(--warning)'],
    [9, 'var(--expense)'],
  ])('returns the color for rate %s', (rate, expected) => {
    expect(getRateColor(rate)).toBe(expected);
  });
});
