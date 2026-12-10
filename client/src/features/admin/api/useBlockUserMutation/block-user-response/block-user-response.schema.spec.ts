import { describe, expect, it } from 'vitest';

import { blockUserResponseSchema } from '#features/admin/api/useBlockUserMutation/block-user-response/block-user-response.schema';

describe('blockUserResponseSchema', () => {
  it('accepts a user block response', () => {
    expect(
      blockUserResponseSchema.safeParse({ id: 'user-1', blocked: true })
        .success,
    ).toBe(true);
  });

  it('rejects a response with an unsupported property', () => {
    expect(
      blockUserResponseSchema.safeParse({
        id: 'user-1',
        blocked: true,
        reason: 'unspecified',
      }).success,
    ).toBe(false);
  });
});
