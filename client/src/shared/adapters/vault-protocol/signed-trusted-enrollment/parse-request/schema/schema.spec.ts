import { describe, expect, it } from 'vitest';

import { buildTrustedEnrollmentTranscript } from '#shared/adapters/vault-protocol/enrollment-transcript/testing/build-trusted-transcript';
import { signedTrustedQrFormat } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/constants';
import { signedTrustedRequestSchema } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/parse-request/schema';

describe('signedTrustedRequestSchema', () => {
  it('accepts a request with the current format and rejects other versions', () => {
    const request = {
      kind: signedTrustedQrFormat.kind,
      formatVersion: signedTrustedQrFormat.version,
      intent: buildTrustedEnrollmentTranscript(),
      transferRequest: { requestId: 'request-1' },
    };

    expect(signedTrustedRequestSchema.safeParse(request).success).toBe(true);
    expect(
      signedTrustedRequestSchema.safeParse({ ...request, formatVersion: 1 })
        .success,
    ).toBe(false);
  });
});
