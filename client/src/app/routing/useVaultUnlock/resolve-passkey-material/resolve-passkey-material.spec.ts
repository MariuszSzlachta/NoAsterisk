import { beforeEach, describe, expect, it, vi } from 'vitest';

import { resolvePasskeyMaterial } from '#app/routing/useVaultUnlock/resolve-passkey-material/resolve-passkey-material';
import type { AvailableVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/types';

const mocks = vi.hoisted(() => ({
  consume:
    vi.fn<
      typeof import('#shared/adapters/webauthn/passkey-unlock-handoff').passkeyUnlockHandoff.consume
    >(),
  run: vi.fn<
    typeof import('#shared/adapters/webauthn/vault-passkey-ceremony').vaultPasskeyCeremony.run
  >(),
  canFallbackToDeviceEnvelope:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/vault-unlock-policy').vaultUnlockPolicy.canFallbackToDeviceEnvelope
    >(),
}));

vi.mock('#shared/adapters/webauthn/passkey-unlock-handoff', () => ({
  passkeyUnlockHandoff: { consume: mocks.consume },
}));

vi.mock('#shared/adapters/webauthn/vault-passkey-ceremony', () => ({
  vaultPasskeyCeremony: { run: mocks.run },
}));

vi.mock('#app/routing/useVaultUnlock/vault-unlock-policy', () => ({
  vaultUnlockPolicy: {
    canFallbackToDeviceEnvelope: mocks.canFallbackToDeviceEnvelope,
    isHighSecurityBootstrap:
      vi.fn<
        typeof import('#app/routing/useVaultUnlock/vault-unlock-policy').vaultUnlockPolicy.isHighSecurityBootstrap
      >(),
  },
}));

const CONTEXT = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  deviceId: 'device-1',
};

const STANDARD_BOOTSTRAP: AvailableVaultBootstrapMetadata = {
  status: 'available',
  protocolVersion: 2,
  cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
  vaultId: 'vault-1',
  keyId: 'key-1',
  deviceId: 'device-1',
  securityProfile: 'standard',
  deviceEnvelope: 'device-envelope',
  passkeyEnvelope: 'passkey-envelope',
};

describe('resolvePasskeyMaterial', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.consume.mockReturnValue(undefined);
    mocks.canFallbackToDeviceEnvelope.mockReturnValue(false);
  });

  it('uses a matching handoff without starting a new passkey ceremony', async () => {
    mocks.consume.mockReturnValue({
      context: CONTEXT,
      credentialId: 'credential-1',
      prfKey: undefined,
    });

    const result = await resolvePasskeyMaterial(
      CONTEXT,
      STANDARD_BOOTSTRAP,
      false,
      vi.fn<() => void>(),
    );

    expect(result).toEqual({ prfKey: undefined, credentialId: 'credential-1' });
    expect(mocks.run).not.toHaveBeenCalled();
  });

  it('uses the device envelope when an optional passkey ceremony fails', async () => {
    mocks.run.mockRejectedValue(new Error('Passkey unavailable'));
    mocks.canFallbackToDeviceEnvelope.mockReturnValue(true);
    const bootstrap: AvailableVaultBootstrapMetadata = {
      ...STANDARD_BOOTSTRAP,
      deviceEnvelope: 'device-envelope',
    };

    const result = await resolvePasskeyMaterial(
      CONTEXT,
      bootstrap,
      false,
      vi.fn<() => void>(),
    );

    expect(result).toEqual({ prfKey: undefined, credentialId: undefined });
    expect(mocks.canFallbackToDeviceEnvelope).toHaveBeenCalledWith(bootstrap);
  });

  it('preserves passkey failures when the vault cannot use a device envelope', async () => {
    mocks.run.mockRejectedValue(new Error('Passkey ceremony failed'));
    const bootstrap: AvailableVaultBootstrapMetadata = {
      status: 'available',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      securityProfile: 'high-security',
      passkeyEnvelope: 'passkey-envelope',
    };

    await expect(
      resolvePasskeyMaterial(CONTEXT, bootstrap, true, vi.fn<() => void>()),
    ).rejects.toThrow('Passkey ceremony failed');
    expect(mocks.canFallbackToDeviceEnvelope).toHaveBeenCalledWith(bootstrap);
  });
});
