import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { useVaultUnlock } from '#app/routing/useVaultUnlock';
import { VaultUnlockScreen } from '#app/routing/VaultUnlockScreen/VaultUnlockScreen';
import type { PersistenceSessionSnapshot } from '#shared/adapters/persistence';

const mockUseVaultUnlock = vi.hoisted(() =>
  vi.fn<typeof import('#app/routing/useVaultUnlock').useVaultUnlock>(),
);

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#app/routing/useVaultUnlock', () => ({
  useVaultUnlock: mockUseVaultUnlock,
}));

const LOCKED_SNAPSHOT: PersistenceSessionSnapshot = {
  status: 'locked',
  error: undefined,
  warning: undefined,
  storage: 'unknown',
};

const UNLOCK_STATE: ReturnType<typeof useVaultUnlock> = {
  error: 'unlock.failed',
  isUnlocking: false,
  canRetry: true,
  requiresReauthentication: false,
  requiresRecovery: false,
  isInitialSetup: false,
  recoveryCode: '',
  recoverySetupCode: undefined,
  recoverySetupQrSvg: undefined,
  trustedDeviceFlow: 'idle',
  trustedDeviceRequestQrSvg: undefined,
  trustedDeviceError: undefined,
  handleRecoveryCodeChange: vi.fn<(value: string) => void>(),
  handleRecovery: vi.fn<() => void>(),
  handleStartInitialSetup: vi.fn<() => void>(),
  handleConfirmInitialSetup: vi.fn<() => void>(),
  handleCopyRecoveryCode: vi.fn<() => void>(),
  handleDownloadRecoveryCode: vi.fn<() => void>(),
  handleStartTrustedDeviceEnrollment: vi.fn<() => void>(),
  handleStartTrustedDeviceResponseScan: vi.fn<() => void>(),
  handleTrustedDeviceResponseScan: vi.fn<(value: string) => void>(),
  handleTrustedDeviceError: vi.fn<() => void>(),
  handleCancelTrustedDeviceEnrollment: vi.fn<() => void>(),
  handleRetry: vi.fn<() => void>(),
};

describe('VaultUnlockScreen', () => {
  it('announces unlock errors and retries the current unlock attempt', () => {
    mockUseVaultUnlock.mockReturnValue(UNLOCK_STATE);

    render(
      <MemoryRouter>
        <VaultUnlockScreen
          snapshot={LOCKED_SNAPSHOT}
          accountId="account-1"
          workspaceId="workspace-1"
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('unlock.failed');
    fireEvent.click(screen.getByRole('button', { name: 'vaultUnlock.submit' }));

    expect(UNLOCK_STATE.handleRetry).toHaveBeenCalledOnce();
  });
});
