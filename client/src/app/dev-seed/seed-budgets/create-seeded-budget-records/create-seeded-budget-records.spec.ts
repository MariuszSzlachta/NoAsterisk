import { describe, expect, it } from 'vitest';

import { createSeededBudgetRecords } from '#app/dev-seed/seed-budgets/create-seeded-budget-records';

describe('createSeededBudgetRecords', () => {
  it('returns all five standard seed budgets', () => {
    const records = createSeededBudgetRecords();

    expect(records).toHaveLength(5);
    expect(records.every((record) => record.budgetType === 'standard')).toBe(
      true,
    );
    expect(records[0]).toMatchObject({
      id: 'b-001-groceries',
      limitAmount: 2500,
      period: { type: 'monthly' },
    });
  });
});
