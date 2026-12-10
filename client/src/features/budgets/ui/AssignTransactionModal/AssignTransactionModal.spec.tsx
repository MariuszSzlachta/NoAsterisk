import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import type { BudgetTransactionInput } from '#features/budgets/model/types/budget-transaction-input';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { AssignTransactionModal } from '#features/budgets/ui/AssignTransactionModal/AssignTransactionModal';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: { readonly description?: string }) =>
      values?.description === undefined ? key : `${key}: ${values.description}`,
  }),
}));

const budget: BudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Groceries',
  color: 'green',
  limitAmount: 500,
  limitCurrency: 'PLN',
  categoryIds: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'custom', dateFrom: '2020-01-01', dateTo: '2035-12-31' },
};

const transactions: readonly BudgetTransactionInput[] = [
  {
    id: 'transaction-1',
    date: '2026-01-10',
    description: 'Market purchase',
    amount: -42,
    currency: 'PLN',
  },
  {
    id: 'transaction-2',
    date: '2026-01-11',
    description: 'Already assigned',
    amount: -15,
    currency: 'PLN',
    budgetId: 'budget-2',
  },
];

describe('AssignTransactionModal', () => {
  beforeEach(() => {
    useBudgetsStore.setState({ budgets: [budget] });
  });

  it('filters assigned transactions and submits the selected transaction', () => {
    const onClose = vi.fn<() => void>();
    const onAssignTransactions =
      vi.fn<(transactionIds: readonly string[], budgetId: string) => void>();

    render(
      <AssignTransactionModal
        isOpen
        budgetId="budget-1"
        onClose={onClose}
        transactions={transactions}
        onAssignTransactions={onAssignTransactions}
      />,
    );

    expect(screen.getByText('Market purchase')).toBeInTheDocument();
    expect(screen.queryByText('Already assigned')).not.toBeInTheDocument();

    const submit = screen.getByRole('button', {
      name: 'budgets.assign.submit',
    });
    expect(submit).toBeDisabled();
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'budgets.assign.selectTransaction: Market purchase',
      }),
    );
    expect(submit).toBeEnabled();
    fireEvent.click(submit);

    expect(onAssignTransactions).toHaveBeenCalledWith(
      ['transaction-1'],
      'budget-1',
    );
    expect(onClose).toHaveBeenCalledOnce();
  });
});
