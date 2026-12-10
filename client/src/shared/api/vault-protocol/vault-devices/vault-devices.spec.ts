import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '#shared/api';
import { vaultDevices } from '#shared/api/vault-protocol/vault-devices';

vi.mock('#shared/api', () => ({
  apiClient: {
    get: vi.fn<typeof apiClient.get>(),
    post: vi.fn<typeof apiClient.post>(),
  },
}));
const getRequest = vi.spyOn(apiClient, 'get');
const postRequest = vi.spyOn(apiClient, 'post');

describe('vaultDevices', () => {
  beforeEach(() => vi.clearAllMocks());

  it('accepts only allowlisted device metadata', async () => {
    const device = {
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'active',
      createdAt: '2026-09-12T00:00:00.000Z',
      lastSeenAt: '2026-09-12T00:00:00.000Z',
    };
    getRequest.mockResolvedValue([device]);
    await expect(vaultDevices.list()).resolves.toHaveLength(1);
    getRequest.mockResolvedValue([{ ...device, serverShare: 'secret' }]);
    await expect(vaultDevices.list()).rejects.toThrow(
      'Invalid vault devices response',
    );
  });

  it('encodes the device ID and rejects invalid identifiers', async () => {
    await vaultDevices.revoke('device/one');
    expect(postRequest).toHaveBeenCalledWith(
      '/users/me/vault/devices/device%2Fone/revoke',
      {},
    );
    await expect(vaultDevices.revoke('')).rejects.toThrow('Invalid device ID');
  });
});
