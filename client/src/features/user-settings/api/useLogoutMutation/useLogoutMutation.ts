import { useState } from 'react';

import { USERS_ME_LOGOUT_PATH } from '#features/user-settings/api/constants/users-me-logout-path';
import type { MutationState } from '#features/user-settings/api/useLogoutMutation/mutation-state';
import type { UseLogoutMutationResult } from '#features/user-settings/api/useLogoutMutation/use-logout-mutation-result';
import { encryptedPersistence } from '#shared/adapters/persistence';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import { apiClient } from '#shared/api';
import { authTokens } from '#shared/api/auth-tokens';

export const useLogoutMutation = (): UseLogoutMutationResult => {
  const [state, setState] = useState<MutationState>({
    isLoading: false,
    error: undefined,
  });

  const mutateAsync = async (): Promise<boolean> => {
    setState({ isLoading: true, error: undefined });

    try {
      await apiClient.post(USERS_ME_LOGOUT_PATH, {});
    } catch {
      // Local logout must complete even when the server session cannot be reached.
    }

    try {
      encryptedPersistence.lock();
    } catch {
      // Clearing local auth state below remains required if persistence locking fails.
    }

    authTokens.clear();
    passkeyUnlockHandoff.clear();
    setState({ isLoading: false, error: undefined });
    return true;
  };

  const reset = (): void => {
    setState({ isLoading: false, error: undefined });
  };

  return { state, mutateAsync, reset };
};
