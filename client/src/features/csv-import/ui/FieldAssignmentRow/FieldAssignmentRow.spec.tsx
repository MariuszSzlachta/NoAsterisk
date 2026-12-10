import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FieldAssignmentRow } from '#features/csv-import/ui/FieldAssignmentRow/FieldAssignmentRow';
import type { SelectOption } from '#shared/ui/Select';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const options: readonly SelectOption[] = [
  { value: '', label: 'import.mapping.skip' },
  { value: 'date', label: 'Date' },
  { value: 'amount', label: 'Amount' },
];
const mergePartners: readonly string[] = [];

describe('FieldAssignmentRow', () => {
  it('shows the source example and reports the assigned domain field', async () => {
    const onFieldChange = vi.fn<(column: string, value: string) => void>();
    const user = userEvent.setup();

    render(
      <FieldAssignmentRow
        header="Value"
        exampleValue="125,50"
        value="date"
        options={options}
        isMerged={false}
        mergePartners={mergePartners}
        onFieldChange={onFieldChange}
      />,
    );

    expect(screen.getByText('125,50')).toBeInTheDocument();
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Amount' }));

    expect(onFieldChange).toHaveBeenCalledWith('Value', 'amount');
  });
});
