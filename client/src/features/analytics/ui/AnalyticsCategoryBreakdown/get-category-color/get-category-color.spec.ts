import { describe, expect, it } from 'vitest';

import { CATEGORY_COLORS } from '#features/analytics/ui/AnalyticsCategoryBreakdown/category-colors';
import { getCategoryColor } from '#features/analytics/ui/AnalyticsCategoryBreakdown/get-category-color';

describe('getCategoryColor', () => {
  it('selects a category color by index and wraps after the palette', () => {
    expect(getCategoryColor(0)).toBe(CATEGORY_COLORS[0]);
    expect(getCategoryColor(CATEGORY_COLORS.length)).toBe(CATEGORY_COLORS[0]);
  });

  it('uses the fallback when the index does not select a palette entry', () => {
    expect(getCategoryColor(-1)).toBe('var(--cat-groceries)');
  });
});
