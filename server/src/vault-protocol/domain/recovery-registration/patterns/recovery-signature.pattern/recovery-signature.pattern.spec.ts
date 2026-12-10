import { recoverySignaturePattern } from '@vault-protocol/domain/recovery-registration/patterns/recovery-signature.pattern';

describe('recoverySignaturePattern', () => {
  it('accepts 64-byte lowercase hexadecimal signatures', () => {
    expect(recoverySignaturePattern.test('b'.repeat(128))).toBe(true);
  });

  it.each(['b'.repeat(127), 'b'.repeat(129), 'B'.repeat(128), 'g'.repeat(128)])(
    'rejects non-canonical signature %s',
    (value) => {
      expect(recoverySignaturePattern.test(value)).toBe(false);
    },
  );
});
