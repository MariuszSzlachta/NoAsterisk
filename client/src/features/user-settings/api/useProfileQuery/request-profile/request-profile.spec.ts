import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ProfileResponse } from '#features/user-settings/api/useProfileQuery/profile-response';
import { requestProfile } from '#features/user-settings/api/useProfileQuery/request-profile';
import { apiClient } from '#shared/api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('requestProfile', () => {
  it('shares an in-flight validated profile request', async () => {
    const profile = {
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
    } satisfies ProfileResponse;
    const getProfile = vi.spyOn(apiClient, 'get').mockResolvedValue(profile);

    const firstRequest = requestProfile();
    const secondRequest = requestProfile();

    expect(secondRequest).toBe(firstRequest);
    await expect(firstRequest).resolves.toEqual(profile);
    expect(getProfile).toHaveBeenCalledTimes(1);
  });
});
