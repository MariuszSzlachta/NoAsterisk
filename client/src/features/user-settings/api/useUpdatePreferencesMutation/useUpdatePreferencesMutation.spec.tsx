import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { USERS_ME_PREFERENCES_PATH } from '#features/user-settings/api/constants/users-me-preferences-path';
import { useUpdatePreferencesMutation } from '#features/user-settings/api/useUpdatePreferencesMutation';
import { apiClient } from '#shared/api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useUpdatePreferencesMutation', () => {
  it('patches the requested preferences and clears loading state on success', async () => {
    const patch = vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined);
    const { result } = renderHook(() => useUpdatePreferencesMutation());

    await act(async () => {
      await result.current.mutateAsync({ currency: 'USD' });
    });

    expect(patch).toHaveBeenCalledWith(USERS_ME_PREFERENCES_PATH, {
      currency: 'USD',
    });
    expect(result.current.state).toEqual({
      isLoading: false,
      error: undefined,
    });
  });
});
