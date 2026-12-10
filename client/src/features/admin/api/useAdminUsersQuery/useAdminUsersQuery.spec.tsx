import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAdminUsersQuery } from '#features/admin/api/useAdminUsersQuery/useAdminUsersQuery';
import { apiClient, useApiQuery } from '#shared/api';

const mockGet = vi.fn<typeof apiClient.get>();
const mockUseApiQuery = vi.fn<typeof useApiQuery>();

vi.mock('#shared/api', () => ({
  apiClient: {
    get: (
      ...args: Parameters<typeof apiClient.get>
    ): ReturnType<typeof apiClient.get> => mockGet(...args),
  },
  useApiQuery: (
    ...args: Parameters<typeof useApiQuery>
  ): ReturnType<typeof useApiQuery> => mockUseApiQuery(...args),
}));

describe('useAdminUsersQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('passes the admin users query key to useApiQuery', () => {
    mockUseApiQuery.mockReturnValue({ status: 'loading' });

    renderHook(() => useAdminUsersQuery());

    expect(mockUseApiQuery).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['admin', 'users'] }),
    );
  });
});
