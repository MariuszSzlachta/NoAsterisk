import { useEffect, useState, useSyncExternalStore } from 'react';

import { subscribeToAuthSession } from '#app/routing/useAuthBootstrap/auth-session-subscriber';
import { getAuthenticated } from '#app/routing/useAuthBootstrap/get-authenticated';
import { REFRESH_ENDPOINT } from '#features/auth/api/constants/refresh-endpoint';
import { apiClient, NetworkError } from '#shared/api';
import { authTokens } from '#shared/api/auth-tokens';

interface AuthBootstrapState {
  readonly isAuthenticated: boolean;
  readonly isBootstrapped: boolean;
  readonly connectionError: boolean;
  readonly retry: () => void;
}

export const useAuthBootstrap = (): AuthBootstrapState => {
  const isAuthenticated = useSyncExternalStore(
    subscribeToAuthSession,
    getAuthenticated,
    getAuthenticated,
  );
  const [isBootstrapped, setIsBootstrapped] = useState(isAuthenticated);
  const [connectionError, setConnectionError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      setIsBootstrapped(true);
      return;
    }

    const abortController = new AbortController();
    const signal = abortController.signal;
    setConnectionError(false);
    void apiClient
      .post(REFRESH_ENDPOINT, {}, { skipAuth: true, signal })
      .then((response) => {
        if (
          !signal.aborted &&
          typeof response === 'object' &&
          response !== null &&
          'accessToken' in response &&
          typeof response.accessToken === 'string' &&
          response.accessToken.length > 0
        ) {
          authTokens.setAccessToken(response.accessToken);
        }
      })
      .catch((error: unknown) => {
        if (!signal.aborted && error instanceof NetworkError) {
          setConnectionError(true);
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          setIsBootstrapped(true);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [isAuthenticated, attempt]);

  return {
    isAuthenticated,
    isBootstrapped,
    connectionError,
    retry: () => {
      setIsBootstrapped(false);
      setAttempt((current) => current + 1);
    },
  };
};
