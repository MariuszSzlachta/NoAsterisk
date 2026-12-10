import { describe, expect, it } from '@jest/globals';

import { refreshSchema } from '@auth/presentation/auth.dto/refresh-schema';

describe('refreshSchema', () => {
  it('accepts the empty request body', () => {
    expect(refreshSchema.parse({})).toEqual({});
  });

  it('rejects request fields because the token is read from the cookie', () => {
    expect(refreshSchema.safeParse({ refreshToken: 'token' }).success).toBe(
      false,
    );
  });
});
