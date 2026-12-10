import { STUB_CATEGORIES, type CategoryInfo } from '#model/category';

export const createCategoryLabelMap = (
  categories: ReadonlyArray<CategoryInfo>,
): ReadonlyMap<string, string> => {
  const labels = new Map(
    categories.map((category) => [category.id, category.label]),
  );

  STUB_CATEGORIES.forEach((category) => {
    const currentLabel = labels.get(category.id);
    if (currentLabel === undefined || currentLabel === category.id) {
      labels.set(category.id, category.label);
    }
  });

  return labels;
};
