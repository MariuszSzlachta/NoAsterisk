import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useInviteCodesQuery } from '#features/admin/api/useInviteCodesQuery/useInviteCodesQuery';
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

describe('useInviteCodesQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('passes the invite codes query key to useApiQuery', () => {
    mockUseApiQuery.mockReturnValue({ status: 'loading' });

    renderHook(() => useInviteCodesQuery());

    expect(mockUseApiQuery).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['admin', 'invite-codes'] }),
    );
  });
});
