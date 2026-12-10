import { describe, expect, it } from '@jest/globals';

import { deleteAccountSchema } from '@user-settings/presentation/dto/delete-account.dto';

describe('deleteAccountSchema', () => {
  it('accepts a non-empty password', () => {
    expect(deleteAccountSchema.parse({ password: 'current-password' })).toEqual(
      { password: 'current-password' },
    );
  });

  it('rejects an empty password and unknown fields', () => {
    expect(deleteAccountSchema.safeParse({ password: '' }).success).toBe(false);
    expect(
      deleteAccountSchema.safeParse({
        password: 'current-password',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
