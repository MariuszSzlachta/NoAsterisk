import { describe, expect, it } from 'vitest';

import { signedTrustedQrFormat } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/constants';

describe('signedTrustedQrFormat', () => {
  it('defines the supported trusted-device QR wire format', () => {
    expect(signedTrustedQrFormat).toEqual({
      kind: 'budgetflow/trusted-device-qr-v2',
      version: 2,
      maxBytes: 32_768,
      signatureLength: 128,
      signatureBytes: 64,
      hexByteLength: 2,
    });
  });
});
