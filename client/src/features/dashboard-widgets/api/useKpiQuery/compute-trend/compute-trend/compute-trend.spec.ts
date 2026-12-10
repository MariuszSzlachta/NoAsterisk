import { describe, expect, it } from 'vitest';

import { computeTrend } from '#features/dashboard-widgets/api/useKpiQuery/compute-trend/compute-trend';

describe('computeTrend', () => {
  it('reports the direction relative to the previous value', () => {
    expect(computeTrend(11, 10)).toBe('up');
    expect(computeTrend(9, 10)).toBe('down');
    expect(computeTrend(10, 10)).toBe('neutral');
  });
});
