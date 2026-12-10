import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { USERS_ME_LOGOUT_PATH } from '#features/user-settings/api/constants/users-me-logout-path';
import { useLogoutMutation } from '#features/user-settings/api/useLogoutMutation';
import { encryptedPersistence } from '#shared/adapters/persistence';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import { apiClient } from '#shared/api';
import { authTokens } from '#shared/api/auth-tokens';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLogoutMutation', () => {
  it('clears local vault, token, and passkey state after the server request', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);
    const lock = vi
      .spyOn(encryptedPersistence, 'lock')
      .mockImplementation(() => undefined);
    const clearToken = vi
      .spyOn(authTokens, 'clear')
      .mockImplementation(() => undefined);
    const clearHandoff = vi
      .spyOn(passkeyUnlockHandoff, 'clear')
      .mockImplementation(() => undefined);
    const { result } = renderHook(() => useLogoutMutation());

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(post).toHaveBeenCalledWith(USERS_ME_LOGOUT_PATH, {});
    expect(lock).toHaveBeenCalledOnce();
    expect(clearToken).toHaveBeenCalledOnce();
    expect(clearHandoff).toHaveBeenCalledOnce();
    expect(result.current.state).toEqual({
      isLoading: false,
      error: undefined,
    });
  });
});
