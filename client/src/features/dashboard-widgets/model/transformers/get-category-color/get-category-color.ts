import { CATEGORY_COLOR_PALETTE } from '#features/dashboard-widgets/model/transformers/constants/category-color-palette';

export const getCategoryColor = (category: string): string =>
  CATEGORY_COLOR_PALETTE.categories[category] ??
  CATEGORY_COLOR_PALETTE.fallback;
