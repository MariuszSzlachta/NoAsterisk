import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DemoTransactionsTab } from '#features/admin/ui/DemoTransactionsTab';
import { useTransactionsStore } from '#model/transaction';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pl' } }),
}));

const originalSave = useTransactionsStore.getState().saveTransactions;

afterEach(() => {
  useTransactionsStore.setState({ saveTransactions: originalSave });
});

describe('DemoTransactionsTab', () => {
  it('keeps the form disabled during a write and allows a retry after failure', async () => {
    const saveTransactions = vi.fn()
      .mockRejectedValueOnce(new Error('Write failed'))
      .mockResolvedValueOnce(undefined);
    useTransactionsStore.setState({ saveTransactions });
    render(<DemoTransactionsTab />);

    fireEvent.click(screen.getByRole('button', { name: 'admin.demo.generate' }));
    expect(screen.getByRole('button', { name: 'admin.demo.saving' })).toBeDisabled();
    expect(await screen.findByRole('alert')).toHaveTextContent('admin.demo.error');

    fireEvent.click(screen.getByRole('button', { name: 'admin.demo.generate' }));
    expect(await screen.findByRole('status')).toHaveTextContent('admin.demo.success');
    expect(saveTransactions).toHaveBeenCalledTimes(2);
  });
});
