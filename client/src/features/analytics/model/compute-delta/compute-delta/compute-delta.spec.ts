import { describe, expect, it } from 'vitest';

import { computeDelta } from '#features/analytics/model/compute-delta/compute-delta';

describe('computeDelta', () => {
  it.each<[number, number, string]>([
    [120, 100, '+20,0%'],
    [80, 100, '-20,0%'],
    [100, 100, '+0,0%'],
    [0, 0, '0,0%'],
    [1, 0, '+∞'],
    [110, -100, '+10,0%'],
  ])('formats the delta from %s to %s as %s', (current, previous, expected) => {
    expect(computeDelta(current, previous)).toBe(expected);
  });
});
