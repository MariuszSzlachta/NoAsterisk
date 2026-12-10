import { describe, expect, it } from 'vitest';

import { getDashboardCategoryLabel } from '#features/dashboard-widgets/model/category-label/get-dashboard-category-label';

describe('getDashboardCategoryLabel', () => {
  it('returns a known category label', () => {
    expect(
      getDashboardCategoryLabel(
        'custom-food',
        new Map([['custom-food', 'Custom category']]),
      ),
    ).toBe('Custom category');
  });

  it('falls back for a missing or unknown category', () => {
    const labels = new Map<string, string>();

    expect(getDashboardCategoryLabel(undefined, labels)).toBe('Bez kategorii');
    expect(getDashboardCategoryLabel('unknown', labels)).toBe('Bez kategorii');
  });
});
