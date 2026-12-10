import { describe, expect, it } from 'vitest';

import { getSeriesColors } from '#features/analytics/model/getSeriesColors/getSeriesColors';

describe('getSeriesColors', () => {
  it('uses metric colors and the primary fallback for custom series', () => {
    expect(getSeriesColors(['income', 'custom-series', 'balance'])).toEqual([
      'var(--income)',
      'var(--primary)',
      'var(--primary)',
    ]);
  });
});
