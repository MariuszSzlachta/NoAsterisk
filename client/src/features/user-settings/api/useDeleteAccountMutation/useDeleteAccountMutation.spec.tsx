import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { USERS_ME_DELETE_PATH } from '#features/user-settings/api/constants/users-me-delete-path';
import { useDeleteAccountMutation } from '#features/user-settings/api/useDeleteAccountMutation';
import { apiClient } from '#shared/api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useDeleteAccountMutation', () => {
  it('sends the password confirmation and clears loading state on success', async () => {
    const remove = vi.spyOn(apiClient, 'delete').mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteAccountMutation());

    await act(async () => {
      await result.current.mutateAsync({ password: 'account-password' });
    });

    expect(remove).toHaveBeenCalledWith(USERS_ME_DELETE_PATH, {
      password: 'account-password',
    });
    expect(result.current.state).toEqual({
      isLoading: false,
      error: undefined,
    });
  });
});
