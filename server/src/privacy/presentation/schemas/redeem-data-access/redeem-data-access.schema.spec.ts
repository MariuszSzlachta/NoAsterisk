import { redeemDataAccessSchema } from '@privacy/presentation/schemas/redeem-data-access';

describe('redeemDataAccessSchema', () => {
  it('accepts two valid credential digests', () => {
    expect(
      redeemDataAccessSchema.safeParse({
        pickupKey: 'a'.repeat(64),
        verificationCode: 'b'.repeat(64),
      }).success,
    ).toBe(true);
  });

  it('rejects missing or malformed credential digests', () => {
    expect(
      redeemDataAccessSchema.safeParse({
        pickupKey: 'a'.repeat(64),
        verificationCode: 'short',
      }).success,
    ).toBe(false);
    expect(
      redeemDataAccessSchema.safeParse({ pickupKey: 'a'.repeat(64) }).success,
    ).toBe(false);
  });
});
