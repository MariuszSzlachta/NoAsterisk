import { describe, it, expect } from 'vitest';
import { buildBudget } from '#domain/budget/budget.entity/testing/build-budget';
import type { BudgetFixtureFields } from '#domain/budget/budget.entity/testing/build-budget';
describe('buildBudget', () => {
  it('builds a valid isolated aggregate with deterministic defaults', () => {
    const first = buildBudget();
    const second = buildBudget();
    expect(first.workspaceId).toBe('ws-001');
    expect(first).not.toBe(second);
  });
  it('preserves every explicit override, including zero balances and empty selections', () => {
    const fields: BudgetFixtureFields = {
      id: 'budget-2',
      workspaceId: 'workspace-2',
      name: 'Override',
      color: '#ffffff',
      limitAmount: 0,
      limitCurrency: 'EUR',
      period: { type: 'yearly' },
      categoryIds: [],
      createdAt: new Date('2026-12-02'),
      isArchived: true,
    };
    expect(buildBudget(fields)).toMatchObject(fields);
  });
});
