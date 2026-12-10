import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import type { BudgetTransactionVM } from '#features/budgets/model/types/budget-transaction-vm';
import { BudgetTransactionList } from '#features/budgets/ui/BudgetCard/budget-transaction-list';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const TRANSACTION: BudgetTransactionVM = {
  id: 'transaction-1',
  description: 'Groceries',
  amount: -19.99,
  currency: 'EUR',
  date: '2026-12-09',
};
const TRANSACTIONS: readonly BudgetTransactionVM[] = [TRANSACTION];
const EMPTY_TRANSACTIONS: readonly BudgetTransactionVM[] = [];

describe('BudgetTransactionList', () => {
  it('renders the empty state when there are no transactions', () => {
    const markup = renderToStaticMarkup(
      <BudgetTransactionList
        transactions={EMPTY_TRANSACTIONS}
        currency="EUR"
      />,
    );

    expect(markup).toContain('budgets.transactions.empty');
  });

  it('renders the description, date and formatted amount for a transaction', () => {
    const markup = renderToStaticMarkup(
      <BudgetTransactionList transactions={TRANSACTIONS} currency="EUR" />,
    );

    expect(markup).toContain('Groceries');
    expect(markup).toContain('2026-12-09');
    expect(markup).toContain('-19,99');
    expect(markup).toContain('EUR');
    expect(markup).toContain('text-expense');
  });
});
