export const cloneChartColors = (
  colors: readonly string[] | undefined,
): readonly string[] | undefined =>
  colors === undefined ? undefined : [...colors];
