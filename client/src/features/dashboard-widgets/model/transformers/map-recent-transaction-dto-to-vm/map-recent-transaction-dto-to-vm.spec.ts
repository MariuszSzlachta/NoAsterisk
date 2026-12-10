import { describe, expect, it } from 'vitest';

import { mapRecentTransactionDtoToVm } from '#features/dashboard-widgets/model/transformers/map-recent-transaction-dto-to-vm';

describe('mapRecentTransactionDtoToVm', () => {
  it('maps transaction fields and resolves the category color', () => {
    expect(
      mapRecentTransactionDtoToVm({
        id: 'transaction-1',
        merchant: 'Market',
        category: 'Zakupy',
        date: '27 cze',
        amount: '−87,43 zł',
        direction: 'expense',
      }),
    ).toEqual({
      id: 'transaction-1',
      merchant: 'Market',
      category: 'Zakupy',
      categoryColor: 'var(--cat-groceries)',
      date: '27 cze',
      amount: '−87,43 zł',
      direction: 'expense',
    });
  });
});
