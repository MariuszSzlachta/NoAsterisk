import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { USERS_ME_CHANGE_PASSWORD_PATH } from '#features/user-settings/api/constants/users-me-change-password-path';
import { useChangePasswordMutation } from '#features/user-settings/api/useChangePasswordMutation';
import { apiClient } from '#shared/api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useChangePasswordMutation', () => {
  it('posts the password change and clears loading state on success', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);
    const { result } = renderHook(() => useChangePasswordMutation());

    await act(async () => {
      await result.current.mutateAsync({
        currentPassword: 'current-password',
        newPassword: 'new-password',
      });
    });

    expect(post).toHaveBeenCalledWith(USERS_ME_CHANGE_PASSWORD_PATH, {
      currentPassword: 'current-password',
      newPassword: 'new-password',
    });
    expect(result.current.state).toEqual({
      isLoading: false,
      error: undefined,
    });
  });
});
