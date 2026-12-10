import { describe, expect, it } from 'vitest';

import { computeTrend } from '#features/analytics/model/compute-delta/compute-trend';

describe('computeTrend', () => {
  it.each<[number, number, 'up' | 'down' | 'neutral']>([
    [2, 1, 'up'],
    [1, 2, 'down'],
    [1, 1, 'neutral'],
    [-1, -2, 'up'],
    [-2, -1, 'down'],
  ])(
    'classifies current value %s against previous value %s as %s',
    (current, previous, expected) => {
      expect(computeTrend(current, previous)).toBe(expected);
    },
  );
});
