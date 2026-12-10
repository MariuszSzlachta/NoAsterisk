import { recoveryChallengePattern } from '@vault-protocol/domain/recovery-registration/patterns/recovery-challenge.pattern';

describe('recoveryChallengePattern', () => {
  it('accepts a 43-character base64url challenge', () => {
    expect(recoveryChallengePattern.test('A'.repeat(43))).toBe(true);
  });

  it.each([
    'A'.repeat(42),
    'A'.repeat(44),
    `${'A'.repeat(42)}=`,
    `${'A'.repeat(42)}+`,
  ])('rejects non-canonical challenge %s', (value) => {
    expect(recoveryChallengePattern.test(value)).toBe(false);
  });
});
