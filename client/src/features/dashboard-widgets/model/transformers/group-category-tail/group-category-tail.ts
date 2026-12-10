import { MAX_VISIBLE_CATEGORIES } from '#features/dashboard-widgets/model/transformers/constants/max-visible-categories';
import type { ChartDataPoint } from '#shared/adapters/charts';

export const groupCategoryTail = (
  data: readonly ChartDataPoint[],
): readonly ChartDataPoint[] => {
  if (data.length <= MAX_VISIBLE_CATEGORIES) {
    return data;
  }

  const sorted = [...data].toSorted((a, b) => b.value - a.value);
  const visible = sorted.slice(0, MAX_VISIBLE_CATEGORIES);
  const tail = sorted.slice(MAX_VISIBLE_CATEGORIES);
  const tailSum = tail.reduce((sum, point) => sum + point.value, 0);

  return [
    ...visible,
    { label: `Inne (${String(tail.length)} kategorii)`, value: tailSum },
  ];
};
