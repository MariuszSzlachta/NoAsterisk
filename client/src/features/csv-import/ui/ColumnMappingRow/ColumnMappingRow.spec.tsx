import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ColumnMappingRow } from '#features/csv-import/ui/ColumnMappingRow/ColumnMappingRow';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('ColumnMappingRow', () => {
  it('reports the selected field for its CSV header', async () => {
    const onFieldChange = vi.fn<(column: string, value: string) => void>();
    const user = userEvent.setup();

    render(
      <ColumnMappingRow
        header="Transaction date"
        value="date"
        onFieldChange={onFieldChange}
      />,
    );

    await user.click(screen.getByRole('combobox'));
    await user.click(
      screen.getByRole('option', { name: 'import.mapping.fields.amount' }),
    );

    expect(onFieldChange).toHaveBeenCalledWith('Transaction date', 'amount');
  });
});
