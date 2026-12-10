import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useProfileQuery } from '#features/user-settings/api/useProfileQuery';
import type { ProfileResponse } from '#features/user-settings/api/useProfileQuery/profile-response';
import { encryptedPersistence } from '#shared/adapters/persistence';

const mocks = vi.hoisted(() => ({
  requestProfile: vi.fn<() => Promise<ProfileResponse>>(),
}));

vi.mock('#features/user-settings/api/useProfileQuery/request-profile', () => ({
  requestProfile: mocks.requestProfile,
}));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useProfileQuery', () => {
  it('loads the validated profile and stores its account context', async () => {
    const profile: ProfileResponse = {
      id: 'user-1',
      email: 'user@example.test',
      displayName: 'User',
      role: 'Member',
      workspaceId: 'workspace-1',
      createdAt: '2026-12-10T00:00:00.000Z',
      preferences: {
        currency: 'PLN',
        dateFormat: 'yyyy-MM-dd',
        language: 'pl',
        theme: 'light',
        homePage: '/dashboard',
      },
    };
    const setAccountContext = vi
      .spyOn(encryptedPersistence, 'setAccountContext')
      .mockImplementation(() => undefined);
    mocks.requestProfile.mockResolvedValue(profile);
    const { result } = renderHook(() => useProfileQuery());

    await waitFor(() => {
      expect(result.current.data).toEqual(profile);
      expect(result.current.isLoading).toBe(false);
    });

    expect(setAccountContext).toHaveBeenCalledWith('user-1', 'workspace-1');
  });
});
