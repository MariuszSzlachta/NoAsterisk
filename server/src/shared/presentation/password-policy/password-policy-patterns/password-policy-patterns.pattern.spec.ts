import { PASSWORD_POLICY_PATTERNS } from '@shared/presentation/password-policy/password-policy-patterns';

describe('PASSWORD_POLICY_PATTERNS', () => {
  it('recognizes the required character groups', () => {
    expect(PASSWORD_POLICY_PATTERNS.uppercase.test('A')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.lowercase.test('a')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.digit.test('7')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.special.test('!')).toBe(true);
    expect(PASSWORD_POLICY_PATTERNS.special.test('a7')).toBe(false);
  });
});
