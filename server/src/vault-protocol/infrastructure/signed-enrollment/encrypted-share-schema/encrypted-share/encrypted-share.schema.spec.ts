import { encryptedEnrollmentShareSchema } from '@vault-protocol/infrastructure/signed-enrollment/encrypted-share-schema';

describe('encryptedEnrollmentShareSchema', () => {
  const validShare = {
    ciphertext: 'encrypted-payload',
    nonce: 'nonce-value',
    authTag: 'authentication-tag',
    infrastructureKeyVersion: 1,
  };

  it('accepts a complete encrypted share record', () => {
    expect(encryptedEnrollmentShareSchema.parse(validShare)).toEqual(
      validShare,
    );
  });

  it('rejects fractional key versions and unexpected fields', () => {
    expect(
      encryptedEnrollmentShareSchema.safeParse({
        ...validShare,
        infrastructureKeyVersion: 1.5,
      }).success,
    ).toBe(false);
    expect(
      encryptedEnrollmentShareSchema.safeParse({
        ...validShare,
        extra: 'unexpected',
      }).success,
    ).toBe(false);
  });
});
