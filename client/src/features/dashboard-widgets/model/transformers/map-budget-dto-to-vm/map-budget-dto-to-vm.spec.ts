import { describe, expect, it } from 'vitest';

import { mapBudgetDtoToVm } from '#features/dashboard-widgets/model/transformers/map-budget-dto-to-vm';

describe('mapBudgetDtoToVm', () => {
  it('maps budget presentation fields without changing their values', () => {
    expect(
      mapBudgetDtoToVm({
        label: 'Groceries',
        spent: 0,
        limit: 500,
        color: 'var(--primary)',
      }),
    ).toEqual({
      label: 'Groceries',
      spent: 0,
      limit: 500,
      color: 'var(--primary)',
    });
  });
});
