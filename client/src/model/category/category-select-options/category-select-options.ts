import { STUB_CATEGORIES } from '#model/category/stub-categories';

interface CategorySelectOption {
  readonly value: string;
  readonly label: string;
}

export const CATEGORY_SELECT_OPTIONS: readonly CategorySelectOption[] =
  STUB_CATEGORIES.map((category) => ({
    value: category.id,
    label: category.label,
  }));
