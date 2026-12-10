import { BUDGET_IDS } from '#app/dev-seed/seed-budgets/budget-ids';
import type { SeedBudget } from '#app/dev-seed/seed-budgets/types';
import type { BudgetRecord } from '#features/budgets';

export const createSeededBudgetRecords = (): ReadonlyArray<BudgetRecord> => {
  const budgets: ReadonlyArray<SeedBudget> = [
    {
      id: BUDGET_IDS.groceries,
      workspaceId: 'default',
      name: 'Jedzenie i spożywcze',
      color: '#22c55e',
      limitAmount: 2500,
      limitCurrency: 'PLN',
      period: { type: 'monthly' },
      categoryIds: ['cat-groceries'],
      createdAt: '2025-01-01T00:00:00.000Z',
      isArchived: false,
    },
    {
      id: BUDGET_IDS.transport,
      workspaceId: 'default',
      name: 'Transport',
      color: '#3b82f6',
      limitAmount: 800,
      limitCurrency: 'PLN',
      period: { type: 'monthly' },
      categoryIds: ['cat-transport'],
      createdAt: '2025-01-01T00:00:00.000Z',
      isArchived: false,
    },
    {
      id: BUDGET_IDS.subscriptions,
      workspaceId: 'default',
      name: 'Subskrypcje',
      color: '#a855f7',
      limitAmount: 350,
      limitCurrency: 'PLN',
      period: { type: 'monthly' },
      categoryIds: ['cat-subscriptions'],
      createdAt: '2025-02-01T00:00:00.000Z',
      isArchived: false,
    },
    {
      id: BUDGET_IDS.entertainment,
      workspaceId: 'default',
      name: 'Rozrywka',
      color: '#f59e0b',
      limitAmount: 600,
      limitCurrency: 'PLN',
      period: { type: 'monthly' },
      categoryIds: ['cat-entertainment'],
      createdAt: '2025-03-01T00:00:00.000Z',
      isArchived: false,
    },
    {
      id: BUDGET_IDS.health,
      workspaceId: 'default',
      name: 'Zdrowie i leki',
      color: '#ef4444',
      limitAmount: 400,
      limitCurrency: 'PLN',
      period: { type: 'monthly' },
      categoryIds: ['cat-health'],
      createdAt: '2025-03-15T00:00:00.000Z',
      isArchived: false,
    },
  ];
  return budgets.map((budget) => ({ ...budget, budgetType: 'standard' }));
};
