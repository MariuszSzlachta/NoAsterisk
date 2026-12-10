import { useCallback, useEffect, useRef, useState } from 'react';

import type { ProfileResponse } from '#features/user-settings/api/useProfileQuery/profile-response';
import { requestProfile } from '#features/user-settings/api/useProfileQuery/request-profile';
import type { UseProfileQueryResult } from '#features/user-settings/api/useProfileQuery/use-profile-query-result';
import { encryptedPersistence } from '#shared/adapters/persistence';
import { NetworkError } from '#shared/api';

export const useProfileQuery = (): UseProfileQueryResult => {
  const [data, setData] = useState<ProfileResponse | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [isNetworkError, setIsNetworkError] = useState(false);
  const isMounted = useRef(false);

  const fetchProfile = useCallback(async (): Promise<void> => {
    if (isMounted.current) {
      setIsLoading(true);
      setError(undefined);
      setIsNetworkError(false);
    }

    try {
      const response = await requestProfile();
      encryptedPersistence.setAccountContext(response.id, response.workspaceId);
      if (isMounted.current) {
        setData(response);
      }
    } catch (failure) {
      if (isMounted.current) {
        setIsNetworkError(failure instanceof NetworkError);
        setError('Nie udało się pobrać profilu');
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    void fetchProfile();
    return () => {
      isMounted.current = false;
    };
  }, [fetchProfile]);

  return { data, isLoading, error, isNetworkError, refetch: fetchProfile };
};
