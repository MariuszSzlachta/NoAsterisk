import { fireEvent, render, screen } from '@testing-library/react';
import type { RuleRecord } from '#model/rules/rule-record';
import { describe, expect, it, vi } from 'vitest';

import { TransactionFormModal } from '#features/transactions/ui/TransactionFormModal';

const EMPTY_RULES: ReadonlyArray<RuleRecord> = [];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('TransactionFormModal', () => {
  it('prevents native form submission and delegates validation to the form hook', () => {
    render(
      <TransactionFormModal
        isOpen
        onClose={vi.fn<() => void>()}
        rules={EMPTY_RULES}
      />,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'transactions.form.submit' }),
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders nothing while closed', () => {
    const { container } = render(
      <TransactionFormModal
        isOpen={false}
        onClose={vi.fn<() => void>()}
        rules={EMPTY_RULES}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
