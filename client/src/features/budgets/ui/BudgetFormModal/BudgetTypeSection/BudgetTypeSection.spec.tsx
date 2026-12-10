import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BudgetType } from '#features/budgets/model/types/budget-type';
import { BudgetTypeSection } from '#features/budgets/ui/BudgetFormModal/BudgetTypeSection/BudgetTypeSection';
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
  periodType: 'monthly',
  dateFrom: '',
  dateTo: '',
};
const form = { values, isEditing: false };
const editForm = { values, isEditing: true };
const createBudgetTypeHandler =
  (_type: BudgetType): (() => void) =>
  () =>
    undefined;
const interactions = { createBudgetTypeHandler };

describe('BudgetTypeSection', () => {
  it('offers standard and savings options when creating a budget', () => {
    render(<BudgetTypeSection form={form} interactions={interactions} />);

    expect(
      screen.getByRole('button', { name: 'budgets.form.typeStandard' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'budgets.form.typeSavings' }),
    ).toBeInTheDocument();
  });

  it('hides the type selector when editing a budget', () => {
    render(<BudgetTypeSection form={editForm} interactions={interactions} />);

    expect(
      screen.queryByRole('button', { name: 'budgets.form.typeStandard' }),
    ).not.toBeInTheDocument();
  });
});
