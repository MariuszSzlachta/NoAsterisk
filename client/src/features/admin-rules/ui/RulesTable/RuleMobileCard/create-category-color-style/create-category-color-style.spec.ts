import { describe, expect, it } from 'vitest';

import { createCategoryColorStyle } from '#features/admin-rules/ui/RulesTable/RuleMobileCard/create-category-color-style';

describe('createCategoryColorStyle', () => {
  it('maps a category color to the inline background color style', () => {
    expect(createCategoryColorStyle('var(--color-food)')).toEqual({
      backgroundColor: 'var(--color-food)',
    });
  });
});
