import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { EmptyVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/types';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

const mocks = vi.hoisted(() => ({
  getVaultBootstrap:
    vi.fn<
      typeof import('#shared/api/vault-protocol/get-vault-bootstrap').getVaultBootstrap
    >(),
}));

vi.mock('#shared/api/vault-protocol/get-vault-bootstrap', () => ({
  getVaultBootstrap: mocks.getVaultBootstrap,
}));

describe('vaultBootstrap', () => {
  beforeEach(() => vi.clearAllMocks());

  it('forwards the abort signal and returns validated bootstrap metadata', async () => {
    const signal = new AbortController().signal;
    const metadata: EmptyVaultBootstrapMetadata = {
      status: 'empty',
      deviceId: 'device-1',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    };
    mocks.getVaultBootstrap.mockResolvedValue(metadata);

    await expect(vaultBootstrap.get(signal)).resolves.toEqual(metadata);
    expect(mocks.getVaultBootstrap).toHaveBeenCalledWith(signal);
  });
});
