import { describe, expect, it } from 'vitest';

import { createSignedTrustedFixture } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/testing/create-signed-trusted-fixture';
import { parseSignedTrustedQr } from '#shared/adapters/vault-protocol/signed-trusted-qr/parse';

describe('parseSignedTrustedQr', () => {
  it('roundtrips both public packets without accepting legacy or root-secret fields', async () => {
    const fixture = await createSignedTrustedFixture();
    try {
      expect(parseSignedTrustedQr(JSON.stringify(fixture.request))).toEqual(
        fixture.request,
      );
      expect(parseSignedTrustedQr(JSON.stringify(fixture.response))).toEqual(
        fixture.response,
      );
      const inputs: ReadonlyArray<{
        readonly text: string;
        readonly message: string;
      }> = [
        { text: 'null', message: 'Invalid trusted-device QR' },
        { text: '[]', message: 'Invalid trusted-device QR' },
        { text: '{', message: 'Invalid trusted-device QR' },
        {
          text: JSON.stringify(fixture.request.transferRequest),
          message: 'Invalid trusted-device request',
        },
        {
          text: JSON.stringify({ ...fixture.response, recoverySeed: 'secret' }),
          message: 'Invalid trusted-device response',
        },
        {
          text: ' '.repeat(32_769),
          message: 'Invalid trusted-device QR',
        },
      ];
      for (const { text, message } of inputs) {
        expect(() => parseSignedTrustedQr(text)).toThrow(message);
      }
    } finally {
      fixture.vmk.fill(0);
    }
  });
});
