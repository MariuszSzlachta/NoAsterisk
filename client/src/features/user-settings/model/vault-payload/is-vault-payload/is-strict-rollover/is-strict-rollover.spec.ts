import { describe, expect, it } from 'vitest';

import { isStrictRollover } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-rollover';
import type { VaultRolloverRecord } from '#features/user-settings/model/vault-payload/types';

const validRollover: VaultRolloverRecord = {
  amount: 25,
  targetType: 'same_budget',
  targetBudgetId: 'budget-1',
};

describe('isStrictRollover', () => {
  it('accepts null or a valid rollover record', () => {
    expect(isStrictRollover(null)).toBe(true);
    expect(isStrictRollover(validRollover)).toBe(true);
  });

  it('rejects an unsupported rollover target', () => {
    const invalidRollover: object = {
      ...validRollover,
      targetType: 'other_budget',
    };

    expect(isStrictRollover(invalidRollover)).toBe(false);
  });

  it('rejects fields outside the rollover contract', () => {
    const rolloverWithExtraField: object = {
      ...validRollover,
      categoryId: 'category-1',
    };

    expect(isStrictRollover(rolloverWithExtraField)).toBe(false);
  });
});
