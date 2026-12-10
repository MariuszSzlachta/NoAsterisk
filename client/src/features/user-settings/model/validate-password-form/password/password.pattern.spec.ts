import { describe, expect, it } from 'vitest';

import { PASSWORD_PATTERNS } from '#features/user-settings/model/validate-password-form/password';

describe('PASSWORD_PATTERNS', () => {
  it('recognizes each required password character class', () => {
    expect(PASSWORD_PATTERNS.uppercase.test('A')).toBe(true);
    expect(PASSWORD_PATTERNS.lowercase.test('a')).toBe(true);
    expect(PASSWORD_PATTERNS.digit.test('7')).toBe(true);
    expect(PASSWORD_PATTERNS.specialCharacter.test('!')).toBe(true);
  });

  it('rejects values outside the represented character class', () => {
    expect(PASSWORD_PATTERNS.uppercase.test('a')).toBe(false);
    expect(PASSWORD_PATTERNS.lowercase.test('A')).toBe(false);
    expect(PASSWORD_PATTERNS.digit.test('x')).toBe(false);
    expect(PASSWORD_PATTERNS.specialCharacter.test('x')).toBe(false);
  });
});
