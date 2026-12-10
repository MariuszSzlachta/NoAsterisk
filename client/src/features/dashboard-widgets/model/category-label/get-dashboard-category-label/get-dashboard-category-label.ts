import { UNCATEGORIZED_CATEGORY_LABEL } from '#features/dashboard-widgets/model/category-label/constants/uncategorized-category-label';

export const getDashboardCategoryLabel = (
  categoryId: string | undefined,
  labels: ReadonlyMap<string, string>,
): string => {
  if (categoryId === undefined) {
    return UNCATEGORIZED_CATEGORY_LABEL;
  }

  return labels.get(categoryId) ?? UNCATEGORIZED_CATEGORY_LABEL;
};
