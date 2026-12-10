import { describe, expect, it } from '@jest/globals';

import { loginSchema } from '@auth/presentation/auth.dto/login-schema';

describe('loginSchema', () => {
  it('accepts a valid email and non-empty password', () => {
    expect(
      loginSchema.parse({ email: 'person@example.com', password: 'secret' }),
    ).toEqual({ email: 'person@example.com', password: 'secret' });
  });

  it('rejects malformed or incomplete input', () => {
    expect(
      loginSchema.safeParse({ email: 'invalid', password: 'secret' }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'person@example.com', password: '' })
        .success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({
        email: 'person@example.com',
        password: 'secret',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
