import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { USERS_ME_PATH } from '#features/user-settings/api/constants/users-me-path';
import { useUpdateProfileMutation } from '#features/user-settings/api/useUpdateProfileMutation';
import { apiClient } from '#shared/api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useUpdateProfileMutation', () => {
  it('patches the profile and clears loading state on success', async () => {
    const patch = vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined);
    const { result } = renderHook(() => useUpdateProfileMutation());

    await act(async () => {
      await result.current.mutateAsync({ displayName: 'Updated name' });
    });

    expect(patch).toHaveBeenCalledWith(USERS_ME_PATH, {
      displayName: 'Updated name',
    });
    expect(result.current.state).toEqual({
      isLoading: false,
      error: undefined,
    });
  });
});
