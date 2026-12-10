import { describe, expect, it } from '@jest/globals';

import { registerSchema } from '@auth/presentation/auth.dto/register-schema';

describe('registerSchema', () => {
  it('accepts a valid registration without an invite code', () => {
    expect(
      registerSchema.parse({
        email: 'person@example.com',
        password: 'StrongPass1!',
        privacyPolicyVersion: '1',
        termsVersion: '1',
      }).email,
    ).toBe('person@example.com');
  });

  it('accepts supported invite codes and rejects invalid input', () => {
    expect(
      registerSchema.safeParse({
        email: 'person@example.com',
        password: 'StrongPass1!',
        inviteCode: 'ABC123',
        privacyPolicyVersion: '1',
        termsVersion: '1',
      }).success,
    ).toBe(true);
    expect(
      registerSchema.safeParse({
        email: 'person@example.com',
        password: 'StrongPass1!',
        inviteCode: 'abc123',
        privacyPolicyVersion: '1',
        termsVersion: '1',
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        email: 'person@example.com',
        password: 'StrongPass1!',
        privacyPolicyVersion: '1',
        termsVersion: '1',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
