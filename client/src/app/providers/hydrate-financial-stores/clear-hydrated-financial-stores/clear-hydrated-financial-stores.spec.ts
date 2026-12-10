import { mapFormValuesToStored } from '#model/transaction';
import { afterEach, describe, expect, it } from 'vitest';

import { clearHydratedFinancialStores } from '#app/providers/hydrate-financial-stores/clear-hydrated-financial-stores';
import { useTransactionsStore } from '#features/transactions';

describe('clearHydratedFinancialStores', () => {
  afterEach(() => {
    useTransactionsStore.getState().replaceTransactions([]);
  });

  it('clears transactions from the hydrated store', () => {
    const transaction = mapFormValuesToStored({
      title: 'Market',
      amount: '12.50',
      date: '2026-08-20',
      type: 'expense',
      categoryId: '',
    });
    useTransactionsStore.setState({ transactions: [transaction] });

    clearHydratedFinancialStores();

    expect(useTransactionsStore.getState().transactions).toEqual([]);
  });
});
