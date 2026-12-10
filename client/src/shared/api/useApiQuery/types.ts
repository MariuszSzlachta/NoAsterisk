import type { QueryKey } from '@tanstack/react-query';

export interface UseApiQueryOptions<TResponse> {
  readonly queryKey: QueryKey;
  readonly queryFn: () => Promise<TResponse>;
  readonly enabled?: boolean;
}
