import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DangerSection } from '#features/user-settings/ui/DangerSection/DangerSection';
import { useDangerSection } from '#features/user-settings/ui/hooks/useDangerSection';
import type { UseDangerSectionResult } from '#features/user-settings/ui/hooks/useDangerSection/use-danger-section-result';

const mocks = vi.hoisted(() => ({
  handleOpenClearDialog: vi.fn<() => void>(),
  handleCloseDeleteDialog: vi.fn<() => void>(),
  handleDeletePasswordChange: vi.fn<(value: string) => void>(),
  handleConfirmDelete: vi.fn<() => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useDangerSection', () => ({
  useDangerSection: vi.fn<() => UseDangerSectionResult>(),
}));

describe('DangerSection', () => {
  it('opens the clear action and handles account deletion confirmation input', () => {
    vi.mocked(useDangerSection).mockReturnValue({
      showClearDialog: false,
      showDeleteDialog: true,
      isDeleting: false,
      deleteError: undefined,
      deletePassword: '',
      handleOpenClearDialog: mocks.handleOpenClearDialog,
      handleCloseClearDialog: vi.fn<() => void>(),
      handleConfirmClear: vi.fn<() => void>(),
      handleOpenDeleteDialog: vi.fn<() => void>(),
      handleCloseDeleteDialog: mocks.handleCloseDeleteDialog,
      handleDeletePasswordChange: mocks.handleDeletePasswordChange,
      handleConfirmDelete: mocks.handleConfirmDelete,
    });

    render(<DangerSection />);

    fireEvent.click(
      screen.getByRole('button', { name: 'settings.danger.clearDataButton' }),
    );
    fireEvent.change(
      screen.getByLabelText('settings.danger.deleteDialog.passwordLabel'),
      { target: { value: 'synthetic-password' } },
    );
    fireEvent.change(
      screen.getByLabelText('settings.confirmDialog.inputLabel'),
      {
        target: { value: 'DELETE' },
      },
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'settings.danger.deleteDialog.confirmButton',
      }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.confirmDialog.cancel' }),
    );

    expect(mocks.handleOpenClearDialog).toHaveBeenCalledOnce();
    expect(mocks.handleDeletePasswordChange).toHaveBeenCalledWith(
      'synthetic-password',
    );
    expect(mocks.handleConfirmDelete).toHaveBeenCalledOnce();
    expect(mocks.handleCloseDeleteDialog).toHaveBeenCalledOnce();
  });
});
