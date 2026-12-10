import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BudgetPeriodSection } from '#features/budgets/ui/BudgetFormModal/BudgetPeriodSection/BudgetPeriodSection';
import type { BudgetFormValues } from '#features/budgets/ui/hooks/useBudgetForm/types';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const values: BudgetFormValues = {
  budgetType: 'standard',
  name: '',
  color: 'blue',
  limitAmount: '',
  limitCurrency: 'PLN',
  periodType: 'custom',
  dateFrom: '2026-01-01',
  dateTo: '2026-01-31',
};
const form = { values, errors: {}, isSavings: false };
const noop = (): void => undefined;
const createPeriodHandler = (
  _period: 'monthly' | 'yearly' | 'custom',
): (() => void) => noop;
const handleDateChange = (_event: React.ChangeEvent<HTMLInputElement>): void =>
  undefined;
const interactions = {
  createPeriodHandler,
  handleDateFromChange: handleDateChange,
  handleDateToChange: handleDateChange,
};

describe('BudgetPeriodSection', () => {
  it('shows period choices and custom date inputs for standard budgets', () => {
    render(<BudgetPeriodSection form={form} interactions={interactions} />);

    expect(
      screen.getByRole('button', { name: 'budgets.form.periodMonthly' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'budgets.form.periodYearly' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('budgets.form.dateFrom')).toHaveValue(
      '2026-01-01',
    );
    expect(screen.getByLabelText('budgets.form.dateTo')).toHaveValue(
      '2026-01-31',
    );
  });
});
