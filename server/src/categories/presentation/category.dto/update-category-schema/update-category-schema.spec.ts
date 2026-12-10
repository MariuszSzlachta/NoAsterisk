import { describe, expect, it } from '@jest/globals';

import { updateCategorySchema } from '@categories/presentation/category.dto/update-category-schema';

describe('updateCategorySchema', () => {
  it('accepts a valid replacement category name', () => {
    expect(updateCategorySchema.parse({ name: 'Utilities' })).toEqual({
      name: 'Utilities',
    });
  });

  it('rejects empty, long and unknown fields', () => {
    expect(updateCategorySchema.safeParse({ name: '' }).success).toBe(false);
    expect(
      updateCategorySchema.safeParse({ name: 'a'.repeat(101) }).success,
    ).toBe(false);
    expect(
      updateCategorySchema.safeParse({ name: 'Food', extra: true }).success,
    ).toBe(false);
  });
});
