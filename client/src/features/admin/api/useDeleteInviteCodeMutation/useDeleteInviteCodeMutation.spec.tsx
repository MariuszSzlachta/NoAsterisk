import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDeleteInviteCodeMutation } from '#features/admin/api/useDeleteInviteCodeMutation/useDeleteInviteCodeMutation';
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

describe('useDeleteInviteCodeMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it('deletes the requested invite code', async () => {
    mockDelete.mockResolvedValue({ id: 'synthetic-invite', deleted: true });
    const { result } = renderHook(() => useDeleteInviteCodeMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.deleteCode('synthetic-invite');
    });

    expect(mockDelete).toHaveBeenCalledWith(
      '/admin/invite-codes/synthetic-invite',
    );
  });

  it('invalidates the invite codes query after success', async () => {
    mockDelete.mockResolvedValue({ id: 'synthetic-invite', deleted: true });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useDeleteInviteCodeMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.deleteCode('synthetic-invite');
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'invite-codes'],
    });
  });
});
