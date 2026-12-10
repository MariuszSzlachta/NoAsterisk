import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BudgetColorSection } from '#features/budgets/ui/BudgetFormModal/BudgetColorSection';
import type { useBudgetForm } from '#features/budgets/ui/hooks/useBudgetForm';
import type { BudgetFormValues } from '#features/budgets/ui/hooks/useBudgetForm/types';
import type { useBudgetFormInteractions } from '#features/budgets/ui/hooks/useBudgetFormInteractions';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { readonly color: string }) =>
      options ? `${key}:${options.color}` : key,
  }),
}));

const values: BudgetFormValues = {
  budgetType: 'standard',
  name: 'Monthly budget',
  color: '#34d399',
  limitAmount: '1000',
  limitCurrency: 'PLN',
  periodType: 'monthly',
  dateFrom: '',
  dateTo: '',
};

const form = {
  values,
} satisfies Pick<ReturnType<typeof useBudgetForm>, 'values'>;

const selectColor = vi.fn<(color: string) => void>();
const createColorHandler = vi.fn<(color: string) => () => void>(
  (color) => () => {
    selectColor(color);
  },
);
const interactions = {
  createColorHandler,
} satisfies Pick<
  ReturnType<typeof useBudgetFormInteractions>,
  'createColorHandler'
>;

describe('BudgetColorSection', () => {
  it('selects the color chosen from the palette', () => {
    const color = '#22c55e';
    render(<BudgetColorSection form={form} interactions={interactions} />);

    fireEvent.click(
      screen.getByRole('button', {
        name: `budgets.form.colorSelect:${color}`,
      }),
    );

    expect(selectColor).toHaveBeenCalledWith(color);
  });
});
