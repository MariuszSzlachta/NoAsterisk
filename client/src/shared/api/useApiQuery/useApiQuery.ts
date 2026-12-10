import { useQuery } from '@tanstack/react-query';

import type { QueryState } from '#shared/api/types';
import type { UseApiQueryOptions } from '#shared/api/useApiQuery/types';

export const useApiQuery = <TResponse>(
  options: UseApiQueryOptions<TResponse>,
): QueryState<TResponse> => {
  const { data, status, fetchStatus, error } = useQuery({
    queryKey: options.queryKey,
    queryFn: options.queryFn,
    enabled: options.enabled,
  });

  if (status === 'pending' && fetchStatus === 'idle') {
    return { status: 'notLoaded' };
  }

  if (status === 'pending') {
    return { status: 'loading' };
  }

  if (status === 'error') {
    return { status: 'error', error: error.message };
  }

  return { status: 'loaded', data };
};
