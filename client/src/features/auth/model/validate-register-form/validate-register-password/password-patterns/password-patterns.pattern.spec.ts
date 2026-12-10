import { describe, expect, it } from 'vitest';

import { PASSWORD_POLICY_PATTERNS } from '#features/auth/model/validate-register-form/validate-register-password/password-patterns';

describe('registration password policy patterns', () => {
  it('recognizes uppercase letters', () => {
    expect(PASSWORD_POLICY_PATTERNS.uppercase.test('A')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.uppercase.test('a')).toBe(false);
  });

  it('recognizes lowercase letters', () => {
    expect(PASSWORD_POLICY_PATTERNS.lowercase.test('a')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.lowercase.test('A')).toBe(false);
  });

  it('recognizes decimal digits', () => {
    expect(PASSWORD_POLICY_PATTERNS.digit.test('7')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.digit.test('x')).toBe(false);
  });

  it('recognizes non-alphanumeric characters', () => {
    expect(PASSWORD_POLICY_PATTERNS.special.test('!')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.special.test('7')).toBe(false);
  });
});
