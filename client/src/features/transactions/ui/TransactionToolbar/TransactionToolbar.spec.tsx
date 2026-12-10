import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TransactionToolbar } from '#features/transactions/ui/TransactionToolbar';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/transactions/ui/hooks/useTransactionToolbar', () => ({
  useTransactionToolbar: () => ({
    searchValue: 'coffee',
    activeTypeTab: 'income',
    dateRange: undefined,
    handleSearchInputChange:
      vi.fn<(event: React.ChangeEvent<HTMLInputElement>) => void>(),
    handleTypeTabChange: vi.fn<(tab: string) => void>(),
    handleDateRangeChange:
      vi.fn<
        (range: import('react-day-picker').DateRange | undefined) => void
      >(),
  }),
}));

describe('TransactionToolbar', () => {
  it('shows filter controls and the optional add action', () => {
    const onAddTransaction = vi.fn<() => void>();
    render(<TransactionToolbar onAddTransaction={onAddTransaction} />);

    expect(screen.getByDisplayValue('coffee')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Wszystkie' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Przychody' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'transactions.addButton' }),
    );
    expect(onAddTransaction).toHaveBeenCalledOnce();
  });
});
