import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { TransactionRow } from '#features/csv-import/model/types';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { ImportPreviewGrid } from '#features/csv-import/ui/ImportPreviewGrid/ImportPreviewGrid';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#shared/adapters/grid', () => ({
  DataGrid: (): React.JSX.Element => <div />,
}));

vi.mock('#features/csv-import/ui/FilterToolbar', () => ({
  FilterToolbar: (): null => null,
}));

const row: TransactionRow = {
  id: 'synthetic-row-1',
  date: '2026-04-03',
  title: 'Synthetic purchase',
  amount: -25,
  currency: 'PLN',
  status: 'ok',
};

describe('ImportPreviewGrid', () => {
  beforeEach(() => {
    useImportWizardStore.getState().reset();
  });

  it('shows an error and blocks continuation when a row is invalid', () => {
    useImportWizardStore
      .getState()
      .setRows([
        { ...row, status: 'error', statusReason: 'Synthetic validation issue' },
      ]);

    render(<ImportPreviewGrid />);

    expect(screen.getByText('import.preview.errorBanner')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'import.nav.continue' }),
    ).toBeDisabled();
  });

  it('allows continuing when a synthetic row is importable', async () => {
    const user = userEvent.setup();
    useImportWizardStore.getState().setRows([row]);

    render(<ImportPreviewGrid />);

    const continueButton = screen.getByRole('button', {
      name: 'import.nav.continue',
    });
    expect(continueButton).toBeEnabled();

    await user.click(continueButton);

    expect(useImportWizardStore.getState().step).toBe(1);
  });
});
