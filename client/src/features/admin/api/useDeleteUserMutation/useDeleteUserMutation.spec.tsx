import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDeleteUserMutation } from '#features/admin/api/useDeleteUserMutation/useDeleteUserMutation';
import { apiClient } from '#shared/api';

const mockDelete = vi.fn<typeof apiClient.delete>();

vi.mock('#shared/api', () => ({
  apiClient: {
    delete: (
      ...args: Parameters<typeof apiClient.delete>
    ): ReturnType<typeof apiClient.delete> => mockDelete(...args),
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

describe('useDeleteUserMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it('deletes the requested user', async () => {
    mockDelete.mockResolvedValue({ id: 'synthetic-user', deleted: true });
    const { result } = renderHook(() => useDeleteUserMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.deleteUser('synthetic-user');
    });

    expect(mockDelete).toHaveBeenCalledWith('/admin/users/synthetic-user');
  });

  it('invalidates the admin users query after success', async () => {
    mockDelete.mockResolvedValue({ id: 'synthetic-user', deleted: true });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useDeleteUserMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.deleteUser('synthetic-user');
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'users'],
    });
  });
});
