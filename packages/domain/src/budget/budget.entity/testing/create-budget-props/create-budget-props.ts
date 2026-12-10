import type { Budget } from '#domain/budget/budget.entity';
export const createBudgetProps = (): Parameters<typeof Budget.create>[0] => ({
  workspaceId: 'ws-001',
  name: 'Zakupy spożywcze',
  color: '#34d399',
  limitAmount: 2000,
  limitCurrency: 'PLN',
  period: { type: 'monthly' },
  categoryIds: ['cat-1', 'cat-2'],
});
