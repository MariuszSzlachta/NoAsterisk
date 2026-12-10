import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BudgetFormFooter } from '#features/budgets/ui/BudgetFormModal/BudgetFormFooter';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const createForm = { isEditing: false };
const editForm = { isEditing: true };
const noop = (): void => undefined;

describe('BudgetFormFooter', () => {
  it('shows create action and closes the form', () => {
    const onClose = vi.fn<() => void>();

    render(<BudgetFormFooter form={createForm} onClose={onClose} />);

    expect(
      screen.getByRole('button', { name: 'budgets.form.create' }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'budgets.form.cancel' }),
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows save action when editing', () => {
    render(<BudgetFormFooter form={editForm} onClose={noop} />);

    expect(
      screen.getByRole('button', { name: 'budgets.form.save' }),
    ).toBeInTheDocument();
  });
});
