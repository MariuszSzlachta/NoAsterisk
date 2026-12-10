import { describe, expect, it } from 'vitest';

import { vaultDeviceSchema } from '#shared/api/vault-protocol/vault-devices-response-schema/vault-device-schema';

describe('vaultDeviceSchema', () => {
  const validDevice = {
    deviceId: 'device-1',
    vaultId: 'vault-1',
    keyId: 'key-1',
    status: 'active',
    createdAt: '2026-09-12T00:00:00.000Z',
    lastSeenAt: '2026-09-12T00:00:00.000Z',
  };

  it('accepts known device metadata and optional public fields', () => {
    expect(
      vaultDeviceSchema.parse({
        ...validDevice,
        signingPublicKey: 'public-key',
        revokedAt: '2026-09-13T00:00:00.000Z',
      }),
    ).toEqual({
      ...validDevice,
      signingPublicKey: 'public-key',
      revokedAt: '2026-09-13T00:00:00.000Z',
    });
  });

  it('rejects fields outside the public device contract', () => {
    expect(
      vaultDeviceSchema.safeParse({ ...validDevice, serverShare: 'secret' })
        .success,
    ).toBe(false);
  });
});
