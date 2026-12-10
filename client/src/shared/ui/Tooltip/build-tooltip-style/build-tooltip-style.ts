import type { CSSProperties } from 'react';

export const buildTooltipStyle = (
  positionStyle: CSSProperties,
  maxWidth: number,
): CSSProperties => ({
  ...positionStyle,
  maxWidth: `${String(maxWidth)}px`,
});
