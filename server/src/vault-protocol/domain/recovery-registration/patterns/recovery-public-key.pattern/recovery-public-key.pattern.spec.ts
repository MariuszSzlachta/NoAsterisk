import { recoveryPublicKeyPattern } from '@vault-protocol/domain/recovery-registration/patterns/recovery-public-key.pattern';

describe('recoveryPublicKeyPattern', () => {
  it('accepts 32-byte lowercase hexadecimal public keys', () => {
    expect(recoveryPublicKeyPattern.test('a'.repeat(64))).toBe(true);
  });

  it.each(['a'.repeat(63), 'a'.repeat(65), 'A'.repeat(64), 'g'.repeat(64)])(
    'rejects non-canonical public key %s',
    (value) => {
      expect(recoveryPublicKeyPattern.test(value)).toBe(false);
    },
  );
});
