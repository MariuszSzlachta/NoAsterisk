/** Determines trend direction based on value comparison. */
export const computeTrend = (
  current: number,
  previous: number,
): 'up' | 'down' | 'neutral' => {
  if (current > previous) {
    return 'up';
  }

  if (current < previous) {
    return 'down';
  }

  return 'neutral';
};
