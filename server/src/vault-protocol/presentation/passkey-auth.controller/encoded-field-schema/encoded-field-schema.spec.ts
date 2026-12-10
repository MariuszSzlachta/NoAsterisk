import { encodedFieldSchema } from '@vault-protocol/presentation/passkey-auth.controller/encoded-field-schema';
import { passkeyAuthInputLimits } from '@vault-protocol/presentation/passkey-auth.controller/passkey-auth-input-limits';

describe('encodedFieldSchema', () => {
  it('accepts a non-empty encoded value within the request limit', () => {
    expect(encodedFieldSchema.safeParse('encoded').success).toBe(true);
    expect(
      encodedFieldSchema.safeParse(
        'a'.repeat(passkeyAuthInputLimits.encodedField),
      ).success,
    ).toBe(true);
  });

  it('rejects empty values and values beyond the request limit', () => {
    expect(encodedFieldSchema.safeParse('').success).toBe(false);
    expect(
      encodedFieldSchema.safeParse(
        'a'.repeat(passkeyAuthInputLimits.encodedField + 1),
      ).success,
    ).toBe(false);
  });
});
