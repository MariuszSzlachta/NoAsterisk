import { describe, expect, it } from 'vitest';

import { deleteUserResponseSchema } from '#features/admin/api/useDeleteUserMutation/delete-user-response/delete-user-response.schema';

describe('deleteUserResponseSchema', () => {
  it('accepts a successful user deletion response', () => {
    expect(
      deleteUserResponseSchema.safeParse({ id: 'user-1', deleted: true })
        .success,
    ).toBe(true);
  });

  it('rejects a response with a missing deletion result', () => {
    expect(deleteUserResponseSchema.safeParse({ id: 'user-1' }).success).toBe(
      false,
    );
  });
});
