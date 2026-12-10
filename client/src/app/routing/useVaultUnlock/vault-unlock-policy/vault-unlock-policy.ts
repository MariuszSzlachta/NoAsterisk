import type { BootstrapEnvelopeState } from '#app/routing/useVaultUnlock/vault-unlock-policy/types';

interface VaultUnlockPolicy {
  isHighSecurityBootstrap(bootstrap: BootstrapEnvelopeState): boolean;
  canFallbackToDeviceEnvelope(bootstrap: BootstrapEnvelopeState): boolean;
}

export const vaultUnlockPolicy: VaultUnlockPolicy = Object.freeze({
  isHighSecurityBootstrap(bootstrap: BootstrapEnvelopeState): boolean {
    return (
      (bootstrap.securityProfile === 'high-security' ||
        (bootstrap.securityProfile === undefined &&
          bootstrap.deviceEnvelope === undefined)) &&
      bootstrap.passkeyEnvelope !== undefined
    );
  },
  canFallbackToDeviceEnvelope(bootstrap: BootstrapEnvelopeState): boolean {
    return (
      !this.isHighSecurityBootstrap(bootstrap) &&
      bootstrap.deviceEnvelope !== undefined
    );
  },
});
