import { describe, expect, it } from 'vitest';

import { SIGNED_METRICS } from '#features/analytics/model/kpi-computation/signed-metrics';

describe('SIGNED_METRICS', () => {
  it('includes metrics whose formatted values must preserve their signs', () => {
    expect(SIGNED_METRICS.has('balance')).toBe(true);
    expect(SIGNED_METRICS.has('savings')).toBe(true);
  });

  it('excludes metrics formatted as absolute values', () => {
    expect(SIGNED_METRICS.has('income')).toBe(false);
    expect(SIGNED_METRICS.has('expenses')).toBe(false);
  });
});
