import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useApiQuery } from '#shared/api/useApiQuery';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { readonly children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useApiQuery', () => {
  it('returns notLoaded when the query is disabled', () => {
    const { result } = renderHook(
      () =>
        useApiQuery({
          queryKey: ['disabled'],
          queryFn: () => Promise.resolve('unused'),
          enabled: false,
        }),
      { wrapper: createWrapper() },
    );

    expect(result.current).toEqual({ status: 'notLoaded' });
  });

  it('returns loaded data after a successful query', async () => {
    const { result } = renderHook(
      () =>
        useApiQuery({
          queryKey: ['loaded'],
          queryFn: () => Promise.resolve({ value: 'ready' }),
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'loaded',
        data: { value: 'ready' },
      });
    });
  });
});
