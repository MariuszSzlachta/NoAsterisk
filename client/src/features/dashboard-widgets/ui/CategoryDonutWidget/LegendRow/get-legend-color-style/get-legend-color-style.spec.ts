import { describe, expect, it } from 'vitest';

import { getLegendColorStyle } from '#features/dashboard-widgets/ui/CategoryDonutWidget/LegendRow/get-legend-color-style';

describe('getLegendColorStyle', () => {
  it('uses the legend item color for its swatch', () => {
    expect(getLegendColorStyle('var(--cat-groceries)')).toEqual({
      backgroundColor: 'var(--cat-groceries)',
    });
  });
});
