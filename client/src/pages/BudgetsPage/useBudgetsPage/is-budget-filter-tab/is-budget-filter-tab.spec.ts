import { describe, expect, it } from 'vitest';

import { isBudgetFilterTab } from '#pages/BudgetsPage/useBudgetsPage/is-budget-filter-tab';

describe('isBudgetFilterTab', () => {
  it('accepts each supported filter tab', () => {
    expect(isBudgetFilterTab('all')).toBe(true);
    expect(isBudgetFilterTab('needsAttention')).toBe(true);
  });

  it('rejects unknown tab values', () => {
    expect(isBudgetFilterTab('invalid')).toBe(false);
  });
});
