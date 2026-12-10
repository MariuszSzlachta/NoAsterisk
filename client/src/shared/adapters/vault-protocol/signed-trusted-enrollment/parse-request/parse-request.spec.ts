import { describe, expect, it } from 'vitest';

import { parseSignedTrustedRequest } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/parse-request';
import { createSignedTrustedFixture } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/testing/create-signed-trusted-fixture';

describe('parseSignedTrustedRequest', () => {
  it('requires matching public identities in the signed intent and native transfer', async () => {
    const fixture = await createSignedTrustedFixture();
    try {
      expect(parseSignedTrustedRequest(fixture.request)).toEqual(
        fixture.request,
      );
      const substitutions: ReadonlyArray<{
        readonly patch: object;
        readonly message: string;
      }> = [
        {
          patch: { accountId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: { workspaceId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: { vaultId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: { keyId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: { oldDeviceId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: { newDeviceId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: { requestId: 'other' },
          message: 'Trusted-device request context mismatch',
        },
        {
          patch: {
            newEphemeralPublicKey: {
              ...fixture.request.transferRequest.newEphemeralPublicKey,
              x: 'other',
            },
          },
          message: 'Invalid trusted-device request',
        },
      ];
      for (const { patch, message } of substitutions) {
        expect(() =>
          parseSignedTrustedRequest({
            ...fixture.request,
            transferRequest: {
              ...fixture.request.transferRequest,
              ...patch,
            },
          }),
        ).toThrow(message);
      }
    } finally {
      fixture.vmk.fill(0);
    }
  });

  it('rejects legacy packets and root-secret fields at either boundary', async () => {
    const fixture = await createSignedTrustedFixture();
    try {
      for (const value of [
        fixture.request.transferRequest,
        { ...fixture.request, recoverySeed: 'secret' },
        {
          ...fixture.request,
          intent: { ...fixture.request.intent, vmk: 'secret' },
        },
        {
          ...fixture.request,
          transferRequest: {
            ...fixture.request.transferRequest,
            recoverySeed: 'secret',
          },
        },
      ]) {
        expect(() => parseSignedTrustedRequest(value)).toThrow(
          'Invalid trusted-device request',
        );
      }
    } finally {
      fixture.vmk.fill(0);
    }
  });
});
