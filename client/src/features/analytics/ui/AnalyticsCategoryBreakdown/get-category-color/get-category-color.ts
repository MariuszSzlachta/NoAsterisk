import { CATEGORY_COLORS } from '#features/analytics/ui/AnalyticsCategoryBreakdown/category-colors';

export const getCategoryColor = (index: number): string =>
  CATEGORY_COLORS[index % CATEGORY_COLORS.length] ?? 'var(--cat-groceries)';
