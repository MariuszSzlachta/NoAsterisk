import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDangerSection } from '#features/user-settings/ui/hooks/useDangerSection';

const mocks = vi.hoisted(() => ({
  clearLocalData:
    vi.fn<
      (options: { readonly removePreferences: boolean }) => Promise<void>
    >(),
  deleteAccount:
    vi.fn<(request: { readonly password: string }) => Promise<boolean>>(),
  logout: vi.fn<() => Promise<boolean>>(),
}));

vi.mock('#features/user-settings/api/useDeleteAccountMutation', () => ({
  useDeleteAccountMutation: () => ({
    state: { isLoading: false, error: undefined },
    mutateAsync: mocks.deleteAccount,
  }),
}));

vi.mock('#features/user-settings/api/useLogoutMutation', () => ({
  useLogoutMutation: () => ({ mutateAsync: mocks.logout }),
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: { clearLocalData: mocks.clearLocalData },
}));

describe('useDangerSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deleteAccount.mockResolvedValue(false);
  });

  it('opens and closes the clear dialog', () => {
    const hook = renderHook(useDangerSection);

    act(() => {
      hook.result.current.handleOpenClearDialog();
    });
    expect(hook.result.current.showClearDialog).toBe(true);

    act(() => {
      hook.result.current.handleCloseClearDialog();
    });
    expect(hook.result.current.showClearDialog).toBe(false);
  });

  it('keeps the delete dialog open when account deletion fails', async () => {
    const hook = renderHook(useDangerSection);

    act(() => {
      hook.result.current.handleOpenDeleteDialog();
      hook.result.current.handleDeletePasswordChange('incorrect-password');
      hook.result.current.handleConfirmDelete();
    });

    await waitFor(() => {
      expect(mocks.deleteAccount).toHaveBeenCalledWith({
        password: 'incorrect-password',
      });
    });
    expect(hook.result.current.showDeleteDialog).toBe(true);
    expect(mocks.clearLocalData).not.toHaveBeenCalled();
    expect(mocks.logout).not.toHaveBeenCalled();

    act(() => {
      hook.result.current.handleCloseDeleteDialog();
    });
    expect(hook.result.current.deletePassword).toBe('');
  });
});
