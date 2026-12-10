import { describe, expect, it } from 'vitest';

import { computeDelta } from '#features/dashboard-widgets/api/useKpiQuery/compute-delta/compute-delta';

describe('computeDelta', () => {
  it('returns no percentage when the previous value is zero', () => {
    expect(computeDelta(10, 0)).toBeUndefined();
  });

  it('computes signed percentages against the absolute previous value', () => {
    expect(computeDelta(120, 100)).toBe('+20.0%');
    expect(computeDelta(80, 100)).toBe('-20.0%');
  });
});
