import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBlockUserMutation } from '#features/admin/api/useBlockUserMutation/useBlockUserMutation';
import { apiClient } from '#shared/api';

const mockPatch = vi.fn<typeof apiClient.patch>();

vi.mock('#shared/api', () => ({
  apiClient: {
    patch: (
      ...args: Parameters<typeof apiClient.patch>
    ): ReturnType<typeof apiClient.patch> => mockPatch(...args),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
});

const createWrapper = (): ((props: {
  readonly children: React.ReactNode;
}) => React.JSX.Element) => {
  const AdminApiQueryWrapper = ({
    children,
  }: {
    readonly children: React.ReactNode;
  }): React.JSX.Element => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return AdminApiQueryWrapper;
};

describe('useBlockUserMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it('sends the user id and requested block state', async () => {
    mockPatch.mockResolvedValue({ id: 'synthetic-user', blocked: true });
    const { result } = renderHook(() => useBlockUserMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.toggleBlock('synthetic-user', true);
    });

    expect(mockPatch).toHaveBeenCalledWith(
      '/admin/users/synthetic-user/block',
      { block: true },
    );
  });

  it('invalidates the admin users query after success', async () => {
    mockPatch.mockResolvedValue({ id: 'synthetic-user', blocked: false });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useBlockUserMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.toggleBlock('synthetic-user', false);
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'users'],
    });
  });
});
