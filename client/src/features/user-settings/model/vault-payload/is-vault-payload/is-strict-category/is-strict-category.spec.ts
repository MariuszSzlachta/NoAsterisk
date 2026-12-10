import { describe, expect, it } from 'vitest';

import { isStrictCategory } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-category';
import type { VaultCategoryRecord } from '#features/user-settings/model/vault-payload/types';

const validCategory: VaultCategoryRecord = {
  id: 'category-1',
  label: 'Food',
  color: '#008000',
};

describe('isStrictCategory', () => {
  it('accepts a category with the required fields', () => {
    expect(isStrictCategory(validCategory)).toBe(true);
  });

  it('rejects fields outside the category contract', () => {
    const categoryWithExtraField: object = {
      ...validCategory,
      transactionIds: ['transaction-1'],
    };

    expect(isStrictCategory(categoryWithExtraField)).toBe(false);
  });
});
