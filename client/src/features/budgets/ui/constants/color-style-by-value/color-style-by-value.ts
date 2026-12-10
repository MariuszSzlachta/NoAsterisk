import type { CSSProperties } from 'react';

import { COLOR_PALETTE } from '#features/budgets/ui/constants/color-palette';

export const COLOR_STYLE_BY_VALUE: Readonly<Record<string, CSSProperties>> =
  Object.fromEntries(
    COLOR_PALETTE.map((color) => [color, { backgroundColor: color }]),
  );
