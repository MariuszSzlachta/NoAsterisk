export const computeDelta = (
  current: number,
  previous: number,
): string | undefined => {
  if (previous === 0) {
    return undefined;
  }

  const percent = ((current - previous) / Math.abs(previous)) * 100;
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${percent.toFixed(1)}%`;
};
