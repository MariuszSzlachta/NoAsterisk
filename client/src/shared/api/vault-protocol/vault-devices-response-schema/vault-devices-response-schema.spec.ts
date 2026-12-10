import { describe, expect, it } from 'vitest';

import { vaultDevicesResponseSchema } from '#shared/api/vault-protocol/vault-devices-response-schema';

const device = {
  deviceId: 'device-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  status: 'active',
  createdAt: '2026-09-12T00:00:00.000Z',
  lastSeenAt: '2026-09-12T00:00:00.000Z',
};

describe('vaultDevicesResponseSchema', () => {
  it('accepts the exact public device shape', () => {
    expect(vaultDevicesResponseSchema.parse([device])).toEqual([device]);
  });

  it('rejects unknown response properties', () => {
    expect(() =>
      vaultDevicesResponseSchema.parse([{ ...device, serverShare: 'secret' }]),
    ).toThrow('Unrecognized key');
  });

  it('rejects invalid status values', () => {
    expect(() =>
      vaultDevicesResponseSchema.parse([{ ...device, status: 'pending' }]),
    ).toThrow('Invalid option');
  });
});
