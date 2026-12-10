import { CATEGORY_I18N_KEYS } from '#features/analytics/model/category-resolution/category-i18n-keys';
import { UNCATEGORIZED_CATEGORY_I18N_KEY } from '#features/analytics/model/category-resolution/uncategorized-category-i18n-key';

/**
 * Resolves a category ID to its i18n key.
 * Returns the key (not the translated label) — caller should pass through t().
 */
export const getCategoryI18nKey = (categoryId: string | undefined): string =>
  categoryId
    ? (CATEGORY_I18N_KEYS[categoryId] ?? categoryId)
    : UNCATEGORIZED_CATEGORY_I18N_KEY;
