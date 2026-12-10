import type { CSSProperties } from 'react';

interface BudgetProgressStyles {
  readonly colorMarker: CSSProperties;
  readonly progressBar: CSSProperties;
}

export const buildBudgetProgressStyles = (
  color: string,
  percentage: number,
): BudgetProgressStyles => ({
  colorMarker: { backgroundColor: color },
  progressBar: {
    width: `${String(percentage)}%`,
    backgroundColor: color,
  },
});
