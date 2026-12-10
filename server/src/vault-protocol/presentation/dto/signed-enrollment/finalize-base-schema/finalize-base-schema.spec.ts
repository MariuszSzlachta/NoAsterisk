import { finalizeSignedEnrollmentBaseSchema } from '@vault-protocol/presentation/dto/signed-enrollment/finalize-base-schema';

describe('finalizeSignedEnrollmentBaseSchema', () => {
  it('accepts a bounded base signed-enrollment proof', () => {
    expect(
      finalizeSignedEnrollmentBaseSchema.safeParse({
        vaultId: '12345678-1234-4234-8234-123456789abc',
        keyId: 'key-1',
        deviceId: 'device-1',
        challenge: 'A'.repeat(43),
        deviceEnvelope: '{}',
        deviceSignature: 'a'.repeat(128),
      }).success,
    ).toBe(true);
  });
});
