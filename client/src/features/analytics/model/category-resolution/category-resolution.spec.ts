import { describe, expect, it } from 'vitest';

import { getCategoryI18nKey } from '#features/analytics/model/category-resolution/category-resolution';

describe('getCategoryI18nKey', () => {
  it('returns i18n key for known category', () => {
    expect(getCategoryI18nKey('cat-groceries')).toBe('categories.groceries');
    expect(getCategoryI18nKey('cat-salary')).toBe('categories.salary');
  });

  it('returns categoryId for unknown category (no key exists)', () => {
    expect(getCategoryI18nKey('cat-fantasy')).toBe('cat-fantasy');
  });

  it('returns uncategorized key for undefined', () => {
    expect(getCategoryI18nKey(undefined)).toBe('categories.uncategorized');
  });
});
