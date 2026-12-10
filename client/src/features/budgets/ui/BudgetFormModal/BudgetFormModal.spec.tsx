import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { BudgetFormModal } from '#features/budgets/ui/BudgetFormModal/BudgetFormModal';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('BudgetFormModal', () => {
  beforeEach(() => {
    useBudgetsStore.setState({ budgets: [] });
  });

  it('shows validation errors and keeps an invalid create form open', () => {
    const onClose = vi.fn<() => void>();

    render(
      <BudgetFormModal isOpen workspaceId="workspace-1" onClose={onClose} />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'budgets.form.create' }),
    );

    expect(
      screen.getByText('budgets.form.errors.nameRequired'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('budgets.form.errors.limitRequired'),
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(useBudgetsStore.getState().budgets).toHaveLength(0);
  });
});
