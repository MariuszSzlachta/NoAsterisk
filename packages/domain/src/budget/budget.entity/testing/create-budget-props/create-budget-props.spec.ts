import { describe, it, expect } from 'vitest';
import { createBudgetProps } from '#domain/budget/budget.entity/testing/create-budget-props';
import { Budget } from '#domain/budget/budget.entity';
describe('createBudgetProps', () => {
  it('provides independent valid input for aggregate creation', () => {
    const first = createBudgetProps();
    const second = createBudgetProps();
    const budget = Budget.create(second);
    expect(budget.name).toBe('Zakupy spożywcze');
    expect(budget.categoryIds).toEqual(['cat-1', 'cat-2']);
    expect(second).not.toBe(first);
    expect(second.period).not.toBe(first.period);
    expect(second.categoryIds).not.toBe(first.categoryIds);
  });
});
