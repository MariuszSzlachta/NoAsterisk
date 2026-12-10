import { describe, expect, it } from 'vitest';

import { inviteCodesResponseSchema } from '#features/admin/api/useInviteCodesQuery/invite-codes-response/invite-codes-response.schema';

describe('inviteCodesResponseSchema', () => {
  it('accepts an invite code in each supported status', () => {
    const codes = [
      { id: 'invite-1', code: 'CODE-1', status: 'Available' },
      { id: 'invite-2', code: 'CODE-2', status: 'Used' },
      { id: 'invite-3', code: 'CODE-3', status: 'Expired' },
    ].map((code) => ({
      ...code,
      createdAt: '2026-01-02T03:04:05.000Z',
      expiresAt: null,
      usedBy: null,
      usedAt: null,
    }));

    expect(
      inviteCodesResponseSchema.safeParse({ codes, total: 3 }).success,
    ).toBe(true);
  });

  it('rejects a code with an unsupported status', () => {
    expect(
      inviteCodesResponseSchema.safeParse({
        codes: [
          {
            id: 'invite-1',
            code: 'CODE-1',
            status: 'Revoked',
            createdAt: '2026-01-02T03:04:05.000Z',
            expiresAt: null,
            usedBy: null,
            usedAt: null,
          },
        ],
        total: 1,
      }).success,
    ).toBe(false);
  });
});
