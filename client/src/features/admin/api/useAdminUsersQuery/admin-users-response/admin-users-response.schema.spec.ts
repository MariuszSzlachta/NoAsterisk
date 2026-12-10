import { describe, expect, it } from 'vitest';

import { adminUsersResponseSchema } from '#features/admin/api/useAdminUsersQuery/admin-users-response/admin-users-response.schema';

describe('adminUsersResponseSchema', () => {
  it('accepts a valid users response', () => {
    expect(
      adminUsersResponseSchema.safeParse({
        users: [
          {
            id: 'user-1',
            email: 'admin@example.test',
            role: 'Superuser',
            createdAt: '2026-01-02T03:04:05.000Z',
            hasVault: true,
          },
        ],
        total: 1,
      }).success,
    ).toBe(true);
  });

  it('rejects unknown response properties', () => {
    expect(
      adminUsersResponseSchema.safeParse({
        users: [],
        total: 0,
        internalNotes: 'private',
      }).success,
    ).toBe(false);
  });

  it('rejects an unsupported user role', () => {
    expect(
      adminUsersResponseSchema.safeParse({
        users: [
          {
            id: 'user-1',
            email: 'admin@example.test',
            role: 'Owner',
            createdAt: '2026-01-02T03:04:05.000Z',
            hasVault: false,
          },
        ],
        total: 1,
      }).success,
    ).toBe(false);
  });
});
