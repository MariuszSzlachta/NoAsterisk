import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ConfirmDialog } from '#features/user-settings/ui/ConfirmDialog/ConfirmDialog';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: { readonly text?: string }) =>
      values?.text === undefined ? key : `${key}: ${values.text}`,
  }),
}));

describe('ConfirmDialog', () => {
  it('enables confirmation only when the confirmation text matches', () => {
    const onConfirm = vi.fn<() => void>();

    render(
      <ConfirmDialog
        title="Delete account"
        description="This action is permanent."
        confirmText="DELETE"
        confirmButtonLabel="Confirm delete"
        onConfirm={onConfirm}
        onCancel={vi.fn<() => void>()}
      />,
    );

    const confirmButton = screen.getByRole('button', {
      name: 'Confirm delete',
    });
    expect(confirmButton).toBeDisabled();

    fireEvent.change(
      screen.getByLabelText('settings.confirmDialog.inputLabel: DELETE'),
      {
        target: { value: 'DELETE' },
      },
    );

    expect(confirmButton).toBeEnabled();
    fireEvent.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
