import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ProfileResponse } from '#features/user-settings/api/useProfileQuery/profile-response';
import { useProfileSection } from '#features/user-settings/ui/hooks/useProfileSection';

const profile: ProfileResponse = {
  id: 'synthetic-user',
  email: 'synthetic@example.test',
  displayName: 'Original name',
  role: 'Member',
  workspaceId: 'synthetic-workspace',
  createdAt: '2026-12-10T00:00:00.000Z',
  preferences: {
    currency: 'PLN',
    dateFormat: 'yyyy-MM-dd',
    language: 'pl',
    theme: 'light',
    homePage: '/dashboard',
  },
};

const mocks = vi.hoisted(() => ({
  refetch: vi.fn<() => Promise<void>>(),
  profileQuery: vi.fn<
    () => {
      readonly data: ProfileResponse;
      readonly isLoading: boolean;
      readonly refetch: () => Promise<void>;
    }
  >(),
  mutateAsync:
    vi.fn<(body: { readonly displayName: string }) => Promise<boolean>>(),
}));

vi.mock('#features/user-settings/api/useProfileQuery', () => ({
  useProfileQuery: mocks.profileQuery,
}));
vi.mock('#features/user-settings/api/useUpdateProfileMutation', () => ({
  useUpdateProfileMutation: () => ({
    state: { isLoading: false, error: undefined },
    mutateAsync: mocks.mutateAsync,
  }),
}));

describe('useProfileSection', () => {
  beforeEach(() => {
    mocks.refetch.mockReset().mockResolvedValue(undefined);
    mocks.profileQuery.mockReturnValue({
      data: profile,
      isLoading: false,
      refetch: mocks.refetch,
    });
    mocks.mutateAsync.mockReset().mockResolvedValue(true);
  });

  it('rejects an invalid display name before calling the update mutation', async () => {
    const { result } = renderHook(() => useProfileSection());

    act(() => {
      result.current.handleNameChange('x'.repeat(101));
    });
    expect(result.current.nameError).toBe('TOO_LONG');

    await expect(result.current.handleSave()).resolves.toBe(false);
    expect(mocks.mutateAsync).not.toHaveBeenCalled();
  });

  it('saves a valid display name and refreshes the profile', async () => {
    const { result } = renderHook(() => useProfileSection());

    act(() => {
      result.current.handleNameChange('Updated name');
    });
    await act(async () => {
      await result.current.handleSave();
    });

    expect(mocks.mutateAsync).toHaveBeenCalledWith({
      displayName: 'Updated name',
    });
    expect(mocks.refetch).toHaveBeenCalledOnce();
    expect(result.current.isDirty).toBe(true);
  });
});
