import { describe, expect, it } from 'vitest';

import { getMetricColors } from '#features/analytics/model/getSeriesColors/getMetricColors';

describe('getMetricColors', () => {
  it('maps metrics to their chart theme colors in order', () => {
    expect(
      getMetricColors(['balance', 'income', 'expenses', 'savings']),
    ).toEqual([
      'var(--primary)',
      'var(--income)',
      'var(--expense)',
      'var(--warning)',
    ]);
  });
});
