import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TransactionStatusBar } from '#features/transactions/ui/TransactionStatusBar';

vi.mock('#features/transactions/ui/hooks/useTransactionStats', () => ({
  useTransactionStats: () => ({
    totalCount: 3,
    uncategorizedCount: 1,
    expenseSum: -42.5,
    incomeSum: 10,
  }),
}));

vi.mock('#features/transactions/ui/constants/format-currency', () => ({
  formatCurrency: (amount: number, currency: string) =>
    `${String(amount)} ${currency}`,
}));

describe('TransactionStatusBar', () => {
  it('shows transaction counts and expense total', () => {
    render(<TransactionStatusBar />);

    expect(screen.getByText('3 transakcji')).toBeInTheDocument();
    expect(screen.getByText('1 bez kategorii')).toBeInTheDocument();
    expect(screen.getByText('Suma wydatków: -42.5 PLN')).toBeInTheDocument();
  });
});
