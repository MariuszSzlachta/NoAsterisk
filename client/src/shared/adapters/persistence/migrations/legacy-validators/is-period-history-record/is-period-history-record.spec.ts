import { describe, expect, it } from 'vitest';

import { isPeriodHistoryRecord } from '#shared/adapters/persistence/migrations/legacy-validators/is-period-history-record';

describe('isPeriodHistoryRecord', () => {
  it('validates history fields and nested rollover data', () => {
    const history = {
      id: 'history-1',
      budgetId: 'budget-1',
      periodFrom: '2026-01-01',
      periodTo: '2026-01-31',
      limitAmount: 100,
      spentAmount: 80,
      remainingAmount: 20,
      closedAt: '2026-02-01T00:00:00.000Z',
      rollover: null,
    };

    expect(isPeriodHistoryRecord(history)).toBe(true);
    expect(
      isPeriodHistoryRecord({
        ...history,
        rollover: {
          amount: 20,
          targetType: 'same_budget',
          targetBudgetId: 'budget-1',
        },
      }),
    ).toBe(true);
    expect(isPeriodHistoryRecord({ ...history, spentAmount: '80' })).toBe(
      false,
    );
    expect(
      isPeriodHistoryRecord({ ...history, rollover: { amount: 20 } }),
    ).toBe(false);
  });
});
