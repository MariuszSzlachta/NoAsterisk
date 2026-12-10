import { describe, expect, it } from 'vitest';

import { isMetricType } from '#features/analytics/model/getSeriesColors/is-metric-type';

describe('isMetricType', () => {
  it('accepts each supported metric', () => {
    expect(isMetricType('balance')).toBe(true);
    expect(isMetricType('income')).toBe(true);
    expect(isMetricType('expenses')).toBe(true);
    expect(isMetricType('savings')).toBe(true);
  });

  it('rejects unknown metric names', () => {
    expect(isMetricType('custom-series')).toBe(false);
    expect(isMetricType('toString')).toBe(false);
  });
});
