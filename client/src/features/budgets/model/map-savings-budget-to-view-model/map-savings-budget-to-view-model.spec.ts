import { describe, expect, it } from 'vitest';

import { mapSavingsBudgetToViewModel } from '#features/budgets/model/map-savings-budget-to-view-model';
import type { SavingsBudgetRecord } from '#features/budgets/model/types/savings-budget-record';

const savingsBudget: SavingsBudgetRecord = {
  id: 'savings-1',
  workspaceId: 'workspace-1',
  name: 'Emergency fund',
  color: 'green',
  limitAmount: 1000,
  limitCurrency: 'PLN',
  categoryIds: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'savings',
  period: null,
};

describe('mapSavingsBudgetToViewModel', () => {
  it('maps a savings budget with no period history', () => {
    expect(
      mapSavingsBudgetToViewModel(savingsBudget, [], [savingsBudget]),
    ).toEqual({
      id: 'savings-1',
      name: 'Emergency fund',
      color: 'green',
      accumulated: 0,
      goalAmount: 1000,
      currency: 'PLN',
      progressPercent: 0,
      lastInflow: null,
    });
  });
});
