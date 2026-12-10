import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TransactionsEmptyState } from '#pages/TransactionsPage/TransactionsEmptyState/TransactionsEmptyState';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('TransactionsEmptyState', () => {
  it('calls the add handler when the add transaction button is activated', () => {
    const onAddTransaction = vi.fn<() => void>();

    render(<TransactionsEmptyState onAddTransaction={onAddTransaction} />);

    expect(
      screen.getByText('transactions.emptyDescription'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'transactions.addButton' }),
    );

    expect(onAddTransaction).toHaveBeenCalledOnce();
  });
});
