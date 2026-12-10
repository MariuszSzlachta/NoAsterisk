import { describe, expect, it } from 'vitest';

import { isPeriodHistoryRecord } from '#features/budgets/model/is-period-history-record';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';

const validRecord: PeriodHistoryRecord = {
  id: 'history-1',
  budgetId: 'budget-1',
  periodFrom: '2026-03-01',
  periodTo: '2026-03-31',
  limitAmount: 100,
  spentAmount: 40,
  remainingAmount: 60,
  closedAt: '2026-04-01',
  rollover: null,
};

describe('isPeriodHistoryRecord', () => {
  it('accepts a history record without a rollover', () => {
    expect(isPeriodHistoryRecord(validRecord)).toBe(true);
  });

  it('accepts a record with a valid rollover', () => {
    expect(
      isPeriodHistoryRecord({
        ...validRecord,
        rollover: {
          amount: 15,
          targetType: 'same_budget',
          targetBudgetId: 'budget-1',
        },
      }),
    ).toBe(true);
  });

  it('rejects malformed numeric fields and rollover targets', () => {
    expect(
      isPeriodHistoryRecord({ ...validRecord, spentAmount: Infinity }),
    ).toBe(false);
    expect(
      isPeriodHistoryRecord({
        ...validRecord,
        rollover: {
          amount: 15,
          targetType: 'other',
          targetBudgetId: 'budget-1',
        },
      }),
    ).toBe(false);
  });
});
