import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useGenerateCodeMutation } from '#features/admin/api/useGenerateCodeMutation/useGenerateCodeMutation';
import { apiClient } from '#shared/api';

const mockPost = vi.fn<typeof apiClient.post>();

vi.mock('#shared/api', () => ({
  apiClient: {
    post: (
      ...args: Parameters<typeof apiClient.post>
    ): ReturnType<typeof apiClient.post> => mockPost(...args),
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

describe('useGenerateCodeMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it('sends the requested expiry and invalidates invite codes after success', async () => {
    mockPost.mockResolvedValue({
      id: 'synthetic-invite',
      code: 'SYNTHETIC-CODE',
      expiresAt: '2026-12-31',
    });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useGenerateCodeMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.generate('2026-12-31');
    });

    expect(mockPost).toHaveBeenCalledWith('/admin/invite-codes', {
      expiresAt: '2026-12-31',
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'invite-codes'],
    });
  });

  it('uses an empty body when no expiry is provided', async () => {
    mockPost.mockResolvedValue({
      id: 'synthetic-invite',
      code: 'SYNTHETIC-CODE',
    });
    const { result } = renderHook(() => useGenerateCodeMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.generate();
    });

    expect(mockPost).toHaveBeenCalledWith('/admin/invite-codes', {});
  });
});
