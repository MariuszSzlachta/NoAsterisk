import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RecoveryBackupUpgradeResult } from '#features/user-settings/ui/hooks/useRecoveryBackupUpgrade/types';
import { RecoveryBackupUpgradeDialog } from '#features/user-settings/ui/RecoveryBackupUpgradeDialog/RecoveryBackupUpgradeDialog';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const recoveryModel: RecoveryBackupUpgradeResult = {
  state: { status: 'notLoaded' },
  operationError: undefined,
  code: 'synthetic-backup-code',
  confirmation: '',
  qrSvg: undefined,
  qrMarkup: { __html: '<svg aria-hidden="true"></svg>' },
  confirmationError: undefined,
  canConfirm: true,
  formMessage: undefined,
  handleConfirmationChange:
    vi.fn<(event: React.ChangeEvent<HTMLInputElement>) => void>(),
  handleConfirm: vi.fn<() => void>(),
  handleCancel: vi.fn<() => void>(),
  handleCopy: vi.fn<() => void>(),
  handleDownload: vi.fn<() => void>(),
  handleRefresh: vi.fn<() => void>(),
};

describe('RecoveryBackupUpgradeDialog', () => {
  it('forwards confirmation, copy, download and cancel actions for an open dialog', () => {
    render(<RecoveryBackupUpgradeDialog model={recoveryModel} />);

    expect(screen.getByText('synthetic-backup-code')).toBeInTheDocument();
    fireEvent.change(
      screen.getByLabelText('settings.vault.rotationBackupConfirmation'),
      { target: { value: 'synthetic-backup-code' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.backupUpgradeCopy' }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'settings.vault.rotationBackupDownload',
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'settings.vault.backupUpgradeConfirm',
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'settings.vault.rotationBackupCancel',
      }),
    );

    expect(recoveryModel.handleConfirmationChange).toHaveBeenCalledOnce();
    expect(recoveryModel.handleCopy).toHaveBeenCalledOnce();
    expect(recoveryModel.handleDownload).toHaveBeenCalledOnce();
    expect(recoveryModel.handleConfirm).toHaveBeenCalledOnce();
    expect(recoveryModel.handleCancel).toHaveBeenCalledOnce();
  });
});
