import { fireEvent, render, screen } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction';
import { describe, expect, it, vi } from 'vitest';

import { DemoTransactionsTab } from '#features/admin/ui/DemoTransactionsTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pl' } }),
}));

describe('DemoTransactionsTab', () => {
  it('keeps the form disabled during a write and allows a retry after failure', async () => {
    const saveTransactions = vi
      .fn<(transactions: ReadonlyArray<StoredTransaction>) => Promise<void>>()
      .mockRejectedValueOnce(new Error('Write failed'))
      .mockResolvedValueOnce(undefined);
    render(<DemoTransactionsTab saveTransactions={saveTransactions} />);

    fireEvent.click(
      screen.getByRole('button', { name: 'admin.demo.generate' }),
    );
    expect(
      screen.getByRole('button', { name: 'admin.demo.saving' }),
    ).toBeDisabled();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'admin.demo.error',
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'admin.demo.generate' }),
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'admin.demo.success',
    );
    expect(saveTransactions).toHaveBeenCalledTimes(2);
  });
});
