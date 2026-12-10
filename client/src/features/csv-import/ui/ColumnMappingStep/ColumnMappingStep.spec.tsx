import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ParsedCsvData } from '#features/csv-import/model/types';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { ColumnMappingStep } from '#features/csv-import/ui/ColumnMappingStep/ColumnMappingStep';
import { getArrayEntry } from '#shared/lib/get-array-entry';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const parsedData: ParsedCsvData = {
  headers: ['Synthetic date', 'Synthetic memo', 'Synthetic value'],
  rows: [
    {
      'Synthetic date': '2026-04-03',
      'Synthetic memo': 'Synthetic purchase',
      'Synthetic value': '25.00',
    },
  ],
  fileName: 'synthetic.csv',
  encoding: 'utf-8',
  separator: ',',
  rowCount: 1,
};

describe('ColumnMappingStep', () => {
  beforeEach(() => {
    useImportWizardStore.getState().reset();
    useImportWizardStore.getState().setParsedData(parsedData);
  });

  it('enables continuation after all required synthetic columns are mapped', async () => {
    const user = userEvent.setup();
    render(<ColumnMappingStep />);

    expect(screen.getByText('Synthetic purchase')).toBeInTheDocument();
    const nextButton = screen.getByRole('button', {
      name: 'import.upload.next',
    });
    expect(nextButton).toBeDisabled();

    const selectors = screen.getAllByRole('combobox');
    await user.click(getArrayEntry(selectors, 0));
    await user.click(
      screen.getByRole('option', { name: 'import.mapping.fields.date' }),
    );
    await user.click(getArrayEntry(selectors, 1));
    await user.click(
      screen.getByRole('option', { name: 'import.mapping.fields.title' }),
    );
    await user.click(getArrayEntry(selectors, 2));
    await user.click(
      screen.getByRole('option', { name: 'import.mapping.fields.amount' }),
    );

    expect(nextButton).toBeEnabled();
  });
});
