import { describe, expect, it } from 'vitest';

import { COLOR_PALETTE } from '#features/budgets/ui/constants/color-palette';
import { COLOR_STYLE_BY_VALUE } from '#features/budgets/ui/constants/color-style-by-value';

describe('COLOR_STYLE_BY_VALUE', () => {
  it.each(COLOR_PALETTE)(
    'assigns the palette color %s as its background',
    (color) => {
      expect(COLOR_STYLE_BY_VALUE[color]?.backgroundColor).toBe(color);
    },
  );
});
