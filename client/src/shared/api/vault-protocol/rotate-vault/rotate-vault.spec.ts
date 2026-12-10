import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '#shared/api';
import { rotateVault } from '#shared/api/vault-protocol/rotate-vault';

vi.mock('#shared/api', () => ({
  apiClient: { post: vi.fn<typeof apiClient.post>() },
}));
const postRequest = vi.spyOn(apiClient, 'post');

const input: Parameters<typeof rotateVault.rotate>[0] = {
  vaultId: 'vault-1',
  deviceId: 'device-1',
  currentKeyId: 'key-1',
  nextKeyId: 'key-2',
  envelopePurpose: 'device-wrap',
  envelope: 'opaque',
  idempotencyKey: 'rotation-1',
};

describe('rotateVault', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends only the allowlisted opaque rotation DTO', async () => {
    postRequest.mockResolvedValue({
      status: 'rotated',
      keyId: 'key-2',
      revokedDeviceCount: 1,
    });
    await expect(rotateVault.rotate(input)).resolves.toEqual({
      status: 'rotated',
      keyId: 'key-2',
      revokedDeviceCount: 1,
    });
    expect(postRequest).toHaveBeenCalledWith('/users/me/vault/rotate', {
      ...input,
      recoveryConfirmed: true,
    });
  });

  it('rejects malformed responses and empty input', async () => {
    postRequest.mockResolvedValue({ status: 'rotated' });
    await expect(rotateVault.rotate(input)).rejects.toThrow(
      'Invalid vault rotation response',
    );
    await expect(
      rotateVault.rotate({ ...input, envelope: '' }),
    ).rejects.toThrow('Invalid vault rotation input');
  });

  it('rejects unsafe response counters and empty key identifiers', async () => {
    postRequest.mockResolvedValue({
      status: 'rotated',
      keyId: '',
      revokedDeviceCount: 1,
    });
    await expect(rotateVault.rotate(input)).rejects.toThrow(
      'Invalid vault rotation response',
    );

    postRequest.mockResolvedValue({
      status: 'rotated',
      keyId: 'key-2',
      revokedDeviceCount: Number.MAX_SAFE_INTEGER + 1,
    });
    await expect(rotateVault.rotate(input)).rejects.toThrow(
      'Invalid vault rotation response',
    );
  });
});
