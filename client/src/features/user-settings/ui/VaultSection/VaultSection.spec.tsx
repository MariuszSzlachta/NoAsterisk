import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { useVaultSection } from '#features/user-settings/ui/hooks/useVaultSection';
import type { UseVaultSectionResult } from '#features/user-settings/ui/hooks/useVaultSection/use-vault-section-result';
import { VaultSection } from '#features/user-settings/ui/VaultSection/VaultSection';

const collections: VaultCollectionBridge = {
  useRecords: () => ({
    transactions: [],
    rules: [],
    categories: [],
    budgets: [],
    periodHistory: [],
    importHistory: [],
  }),
  getRecords: () => ({
    transactions: [],
    rules: [],
    categories: [],
    budgets: [],
    periodHistory: [],
    importHistory: [],
  }),
  publish: () => undefined,
};

const mocks = vi.hoisted(() => ({
  handleSync: vi.fn<() => void>(),
  handleExport: vi.fn<() => void>(),
  handleTriggerImport: vi.fn<() => void>(),
  handleFileInputChange:
    vi.fn<(event: React.ChangeEvent<HTMLInputElement>) => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useVaultSection', () => ({
  useVaultSection: vi.fn<() => UseVaultSectionResult>(),
}));
vi.mock('#features/user-settings/ui/RecoveryBackupUpgrade', () => ({
  RecoveryBackupUpgrade: () => null,
}));
vi.mock('#features/user-settings/ui/TrustedDeviceApproval', () => ({
  TrustedDeviceApproval: () => null,
}));
vi.mock('#features/user-settings/ui/RotationRecoveryDialog', () => ({
  RotationRecoveryDialog: () => null,
}));
vi.mock('#features/user-settings/ui/VaultCheckpointRecovery', () => ({
  VaultCheckpointRecovery: () => null,
}));

describe('VaultSection', () => {
  it('forwards vault sync, export and import interactions', () => {
    vi.mocked(useVaultSection).mockReturnValue({
      rotationRecoveryConfirmation: {
        recoveryCode: undefined,
        confirmation: '',
        canConfirm: false,
        confirmationError: undefined,
        confirmRecoveryCode: vi
          .fn<() => Promise<boolean>>()
          .mockResolvedValue(false),
        handleConfirmationChange:
          vi.fn<(event: React.ChangeEvent<HTMLInputElement>) => void>(),
        handleConfirm: vi.fn<() => void>(),
        handleCancel: vi.fn<() => void>(),
        handleDownload: vi.fn<() => void>(),
      },
      vaultInfo: {
        status: 'never-synced',
        lastSync: undefined,
        remoteRevision: undefined,
      },
      dataStats: {
        transactions: 0,
        categories: 0,
        budgets: 0,
        rules: 0,
        periodHistory: 0,
        importHistory: 0,
        sizeKb: 0,
      },
      isSyncing: false,
      isChangingSecurity: false,
      isRotating: false,
      isHighSecurity: false,
      isPasskeyUnlock: false,
      importError: undefined,
      fileInputKey: 0,
      fileInputRef: { current: null },
      handleSync: mocks.handleSync,
      handleRestore: vi.fn<() => void>(),
      handleCheckpointRestored: vi.fn<() => void>(),
      handleExport: mocks.handleExport,
      handleTriggerImport: mocks.handleTriggerImport,
      handleFileInputChange: mocks.handleFileInputChange,
      handleEnableHighSecurity: vi.fn<() => void>(),
      handleEnablePasskeyUnlock: vi.fn<() => void>(),
      handleRotateVmk: vi.fn<() => void>(),
    });

    render(<VaultSection collections={collections} />);

    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.sync' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.export' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.import' }),
    );
    fireEvent.change(screen.getByLabelText('settings.vault.importLabel'), {
      target: { files: [new File(['synthetic'], 'synthetic.json')] },
    });

    expect(mocks.handleSync).toHaveBeenCalledOnce();
    expect(mocks.handleExport).toHaveBeenCalledOnce();
    expect(mocks.handleTriggerImport).toHaveBeenCalledOnce();
    expect(mocks.handleFileInputChange).toHaveBeenCalledOnce();
  });
});
