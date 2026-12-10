import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { PreferencesValues } from '#features/user-settings/model/types/preferences-values';
import { PrefRow } from '#features/user-settings/ui/PreferencesSection/PrefRow/PrefRow';
import type { SelectOption } from '#shared/ui/Select';

const options: readonly SelectOption[] = [
  { value: 'pl', label: 'Polski' },
  { value: 'en', label: 'English' },
];

describe('PrefRow', () => {
  it('marks unsaved values and reports a selected preference', async () => {
    const onChange =
      vi.fn<(field: keyof PreferencesValues, value: string) => void>();
    const user = userEvent.setup();

    render(
      <PrefRow
        label="Language"
        description="Application language"
        options={options}
        value="en"
        storeValue="pl"
        field="language"
        unsavedLabel="Unsaved"
        onChange={onChange}
      />,
    );

    expect(screen.getByLabelText('Unsaved')).toBeInTheDocument();
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Polski' }));

    expect(onChange).toHaveBeenCalledWith('language', 'pl');
  });
});
