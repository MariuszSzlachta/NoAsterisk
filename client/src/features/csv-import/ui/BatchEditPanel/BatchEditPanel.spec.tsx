import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BatchEditPanel } from '#features/csv-import/ui/BatchEditPanel/BatchEditPanel';

const callbacks = vi.hoisted(() => ({
  apply: vi.fn<() => void>(),
  skip: vi.fn<() => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/csv-import/ui/hooks/useBatchEditPanel', () => ({
  useBatchEditPanel: () => ({
    isOpen: true,
    field: 'title',
    originalValue: 'Market',
    newValue: 'Grocery store',
    similarRows: [
      {
        id: 'row-2',
        date: '2026-01-02',
        title: 'Market visit',
        amount: -45,
        currency: 'PLN',
        status: 'valid',
      },
    ],
    handleApply: callbacks.apply,
    handleSkip: callbacks.skip,
  }),
}));

describe('BatchEditPanel', () => {
  it('shows the edit preview and applies the change to similar rows', () => {
    render(<BatchEditPanel />);

    expect(screen.getByText('Market')).toBeInTheDocument();
    expect(screen.getByText('Grocery store')).toBeInTheDocument();
    expect(screen.getByText('Market visit')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'import.batchEdit.applyAll' }),
    );

    expect(callbacks.apply).toHaveBeenCalledOnce();
  });
});
