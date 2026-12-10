import { CATEGORY_SELECT_OPTIONS } from '#model/category/category-select-options';
import { STUB_CATEGORIES } from '#model/category/stub-categories';
import { describe, expect, it } from 'vitest';

describe('category select options', () => {
  it('provides a unique select option for every stub category', () => {
    expect(CATEGORY_SELECT_OPTIONS).toHaveLength(STUB_CATEGORIES.length);
    expect(
      new Set(CATEGORY_SELECT_OPTIONS.map((option) => option.value)).size,
    ).toBe(STUB_CATEGORIES.length);
    expect(CATEGORY_SELECT_OPTIONS).toEqual(
      STUB_CATEGORIES.map((category) => ({
        value: category.id,
        label: category.label,
      })),
    );
  });
});
