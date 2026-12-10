import { describe, expect, it } from 'vitest';

import { deleteInviteCodeResponseSchema } from '#features/admin/api/useDeleteInviteCodeMutation/delete-invite-code-response/delete-invite-code-response.schema';

describe('deleteInviteCodeResponseSchema', () => {
  it('accepts a successful invite code deletion response', () => {
    expect(
      deleteInviteCodeResponseSchema.safeParse({
        id: 'invite-1',
        deleted: true,
      }).success,
    ).toBe(true);
  });

  it('rejects a response with the wrong deleted value type', () => {
    expect(
      deleteInviteCodeResponseSchema.safeParse({
        id: 'invite-1',
        deleted: 'true',
      }).success,
    ).toBe(false);
  });
});
