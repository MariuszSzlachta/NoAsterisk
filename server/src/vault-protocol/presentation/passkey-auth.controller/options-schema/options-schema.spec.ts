import { passkeyOptionsSchema } from '@vault-protocol/presentation/passkey-auth.controller/options-schema';
import { passkeyAuthInputLimits } from '@vault-protocol/presentation/passkey-auth.controller/passkey-auth-input-limits';

describe('passkeyOptionsSchema', () => {
  it('accepts an email with an optional device identifier', () => {
    expect(
      passkeyOptionsSchema.safeParse({
        email: 'member@example.com',
        deviceId: 'device-1',
      }).success,
    ).toBe(true);
    expect(
      passkeyOptionsSchema.safeParse({ email: 'member@example.com' }).success,
    ).toBe(true);
  });

  it('rejects invalid email, empty device identifiers and unknown fields', () => {
    expect(passkeyOptionsSchema.safeParse({ email: 'invalid' }).success).toBe(
      false,
    );
    expect(
      passkeyOptionsSchema.safeParse({
        email: 'member@example.com',
        deviceId: '',
      }).success,
    ).toBe(false);
    expect(
      passkeyOptionsSchema.safeParse({
        email: 'member@example.com',
        deviceId: 'd'.repeat(passkeyAuthInputLimits.deviceId + 1),
      }).success,
    ).toBe(false);
    expect(
      passkeyOptionsSchema.safeParse({
        email: 'member@example.com',
        accountId: 'account-1',
      }).success,
    ).toBe(false);
  });
});
