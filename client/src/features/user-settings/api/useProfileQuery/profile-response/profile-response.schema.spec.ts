import { describe, expect, it } from 'vitest';

import { profileResponseSchema } from '#features/user-settings/api/useProfileQuery/profile-response';

describe('profileResponseSchema', () => {
  it('keeps the validated profile fields and omits unrelated server fields', () => {
    const profile = profileResponseSchema.parse({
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
    });

    expect(profile).toMatchObject({
      id: 'user-1',
      email: 'user@example.test',
      displayName: 'User',
      workspaceId: 'workspace-1',
    });
  });
});
