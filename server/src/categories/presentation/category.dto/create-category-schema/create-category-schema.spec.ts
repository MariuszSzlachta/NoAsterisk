import { describe, expect, it } from '@jest/globals';

import { createCategorySchema } from '@categories/presentation/category.dto/create-category-schema';

describe('createCategorySchema', () => {
  it('accepts a category name within the configured length', () => {
    expect(createCategorySchema.parse({ name: 'Food' })).toEqual({
      name: 'Food',
    });
  });

  it('rejects empty, long and unknown fields', () => {
    expect(createCategorySchema.safeParse({ name: '' }).success).toBe(false);
    expect(
      createCategorySchema.safeParse({ name: 'a'.repeat(101) }).success,
    ).toBe(false);
    expect(
      createCategorySchema.safeParse({ name: 'Food', extra: true }).success,
    ).toBe(false);
  });
});
