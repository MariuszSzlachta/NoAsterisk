import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useRecoveryBackupUpgrade } from '#features/user-settings/ui/hooks/useRecoveryBackupUpgrade';
import type { RecoveryBackupUpgradeResult } from '#features/user-settings/ui/hooks/useRecoveryBackupUpgrade/types';
import { RecoveryBackupUpgrade } from '#features/user-settings/ui/RecoveryBackupUpgrade/RecoveryBackupUpgrade';

const mocks = vi.hoisted(() => ({
  handleRefresh: vi.fn<() => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useRecoveryBackupUpgrade', () => ({
  useRecoveryBackupUpgrade: vi.fn<() => RecoveryBackupUpgradeResult>(),
}));

describe('RecoveryBackupUpgrade', () => {
  it('shows the operation error and retries the backup check', () => {
    vi.mocked(useRecoveryBackupUpgrade).mockReturnValue({
      state: { status: 'error', error: 'synthetic query failure' },
      operationError: 'synthetic operation failure',
      code: undefined,
      confirmation: '',
      qrSvg: undefined,
      qrMarkup: undefined,
      confirmationError: undefined,
      canConfirm: false,
      formMessage: undefined,
      handleConfirmationChange:
        vi.fn<(event: React.ChangeEvent<HTMLInputElement>) => void>(),
      handleConfirm: vi.fn<() => void>(),
      handleCancel: vi.fn<() => void>(),
      handleCopy: vi.fn<() => void>(),
      handleDownload: vi.fn<() => void>(),
      handleRefresh: mocks.handleRefresh,
    });

    render(<RecoveryBackupUpgrade />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'synthetic operation failure',
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'settings.vault.backupUpgradeRecheck',
      }),
    );
    expect(mocks.handleRefresh).toHaveBeenCalledOnce();
  });
});
