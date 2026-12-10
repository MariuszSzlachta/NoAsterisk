import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { useVaultCheckpointRecovery } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery';
import type { VaultCheckpointRecoveryActions } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/types';
import { VaultCheckpointRecovery } from '#features/user-settings/ui/VaultCheckpointRecovery/VaultCheckpointRecovery';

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
  startRecovery: vi.fn<() => void>(),
  startSharing: vi.fn<() => void>(),
  submitCode: vi.fn<(text: string) => void>(),
  cancel: vi.fn<() => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useVaultCheckpointRecovery', () => ({
  useVaultCheckpointRecovery: vi.fn<() => VaultCheckpointRecoveryActions>(),
}));

const createActions = (
  phase: VaultCheckpointRecoveryActions['phase'],
): VaultCheckpointRecoveryActions => ({
  phase,
  error: undefined,
  startRecovery: mocks.startRecovery,
  startSharing: mocks.startSharing,
  submitCode: mocks.submitCode,
  exportLocalChanges: vi.fn<() => void>(),
  restore: vi.fn<() => void>(),
  cancel: mocks.cancel,
});

describe('VaultCheckpointRecovery', () => {
  it('starts a sharing ceremony from the idle state', () => {
    vi.mocked(useVaultCheckpointRecovery).mockReturnValue(
      createActions({ kind: 'idle' }),
    );

    render(
      <VaultCheckpointRecovery
        collections={collections}
        required
        disabled={false}
        onExportLocalChanges={vi.fn<() => void>()}
        onRestored={vi.fn<() => void>()}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.checkpoint.share' }),
    );

    expect(mocks.startSharing).toHaveBeenCalledOnce();
  });

  it('submits a synthetic text code and exposes cancellation while sharing', () => {
    vi.mocked(useVaultCheckpointRecovery).mockReturnValue(
      createActions({ kind: 'sharing' }),
    );

    render(
      <VaultCheckpointRecovery
        collections={collections}
        required={false}
        disabled={false}
        onExportLocalChanges={vi.fn<() => void>()}
        onRestored={vi.fn<() => void>()}
      />,
    );

    fireEvent.change(
      screen.getByLabelText('settings.vault.checkpoint.enterCode'),
      { target: { value: 'synthetic-checkpoint-code' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.checkpoint.useCode' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.vault.checkpoint.cancel' }),
    );

    expect(mocks.submitCode).toHaveBeenCalledWith('synthetic-checkpoint-code');
    expect(mocks.cancel).toHaveBeenCalledOnce();
  });
});
