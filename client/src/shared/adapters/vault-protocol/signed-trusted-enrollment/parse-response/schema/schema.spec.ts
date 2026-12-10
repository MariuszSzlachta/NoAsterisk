import { describe, expect, it } from 'vitest';

import { buildTrustedEnrollmentTranscript } from '#shared/adapters/vault-protocol/enrollment-transcript/testing/build-trusted-transcript';
import { signedTrustedQrFormat } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/constants';
import { signedTrustedResponseSchema } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/parse-response/schema';

describe('signedTrustedResponseSchema', () => {
  it('requires a fixed-length hexadecimal delegation signature', () => {
    const response = {
      kind: signedTrustedQrFormat.kind,
      formatVersion: signedTrustedQrFormat.version,
      intent: buildTrustedEnrollmentTranscript(),
      transferResponse: { envelope: 'synthetic-envelope' },
      delegationSignature: 'a'.repeat(signedTrustedQrFormat.signatureLength),
    };

    expect(signedTrustedResponseSchema.safeParse(response).success).toBe(true);
    expect(
      signedTrustedResponseSchema.safeParse({
        ...response,
        delegationSignature: 'z'.repeat(signedTrustedQrFormat.signatureLength),
      }).success,
    ).toBe(false);
  });
});
