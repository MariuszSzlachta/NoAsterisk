import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useRecoveryBackupUpgradeMutation } from '#features/user-settings/api/useRecoveryBackupUpgradeMutation';
import type { RecoveryBackupUpgradeOutcome } from '#features/user-settings/model/recovery-backup-upgrade/types';
import { useRecoveryBackupUpgradeStore } from '#features/user-settings/store/useRecoveryBackupUpgradeStore';
import { useRecoveryBackupOperation } from '#features/user-settings/ui/hooks/useRecoveryBackupOperation';
import { encryptedPersistence } from '#shared/adapters/persistence';

vi.mock('#features/user-settings/api/useRecoveryBackupUpgradeMutation', () => ({
  useRecoveryBackupUpgradeMutation: vi.fn<() => void>(),
}));
vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    getGeneration: () => 1,
    isUnlocked: vi.fn<() => boolean>(() => true),
    subscribe: vi.fn<(listener: () => void) => () => void>(
      (_listener) => () => {},
    ),
  },
}));
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(true);
  vi.mocked(encryptedPersistence.subscribe).mockImplementation(() => () => {});
  useRecoveryBackupUpgradeStore.getState().reset();
});
describe('useRecoveryBackupOperation', () => {
  it('should prevent duplicate submissions and discard late success after cancellation', async () => {
    const finish = vi.fn<(outcome: RecoveryBackupUpgradeOutcome) => void>();
    const register = vi.fn<() => Promise<RecoveryBackupUpgradeOutcome>>(
      () =>
        new Promise<RecoveryBackupUpgradeOutcome>((resolve) => {
          finish.mockImplementation(resolve);
        }),
    );
    vi.mocked(useRecoveryBackupUpgradeMutation).mockReturnValue({
      registerBackup: register,
    });
    const hook = renderHook(() =>
      useRecoveryBackupOperation({
        canStart: true,
        clearForm: () => {},
        requestConfirmation: () => Promise.resolve(false),
      }),
    );
    act(() => {
      hook.result.current.handleStart();
      hook.result.current.handleStart();
    });
    expect(register).toHaveBeenCalledTimes(1);
    expect(hook.result.current.phase).toBe('working');
    await act(async () => {
      hook.result.current.handleCancel();
      finish('registered');
      await Promise.resolve();
    });
    expect(hook.result.current.phase).toBe('idle');
    hook.unmount();
  });

  it('should clear the latest form when the persistence session locks', () => {
    const firstClearForm = vi.fn<() => void>();
    const latestClearForm = vi.fn<() => void>();
    vi.mocked(useRecoveryBackupUpgradeMutation).mockReturnValue({
      registerBackup: vi.fn<() => Promise<RecoveryBackupUpgradeOutcome>>(),
    });
    const hook = renderHook(
      ({ clearForm }) =>
        useRecoveryBackupOperation({
          canStart: false,
          clearForm,
          requestConfirmation: () => Promise.resolve(false),
        }),
      { initialProps: { clearForm: firstClearForm } },
    );
    const listener = vi.mocked(encryptedPersistence.subscribe).mock
      .calls[0]?.[0];
    if (listener === undefined) {
      throw new Error('Persistence listener was not registered');
    }

    hook.rerender({ clearForm: latestClearForm });
    vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(false);
    act(() => {
      listener();
    });

    expect(firstClearForm).not.toHaveBeenCalled();
    expect(latestClearForm).toHaveBeenCalledOnce();
    hook.unmount();
  });
});
