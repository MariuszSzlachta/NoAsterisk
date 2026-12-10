import type { AvailableVaultBootstrap } from '@vault-protocol/domain/ports/vault-bootstrap';
import { vaultBootstrapProtocol } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/vault-bootstrap-protocol';
import type { AvailableVaultBootstrapInput } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/types';

export const mapAvailableVaultBootstrap = ({
  deviceId,
  keyset,
  securityProfile,
  envelopes,
}: AvailableVaultBootstrapInput): AvailableVaultBootstrap => {
  const deviceEnvelope = envelopes.find(
    (item) => item.purpose === 'device-wrap',
  )?.envelope;
  const passkeyEnvelope = envelopes.find(
    (item) => item.purpose === 'passkey-wrap',
  )?.envelope;
  const shared: Omit<
    AvailableVaultBootstrap,
    'deviceEnvelope' | 'passkeyEnvelope'
  > = {
    status: 'available',
    deviceId,
    vaultId: keyset.vaultId,
    keyId: keyset.keyId,
    securityProfile,
    ...vaultBootstrapProtocol,
    ...(keyset.recoveryPublicKey === null
      ? {}
      : { recoveryPublicKey: keyset.recoveryPublicKey }),
  };
  if (deviceEnvelope === undefined) {
    if (passkeyEnvelope === undefined) {
      throw new Error('Vault device envelope is missing');
    }

    return { ...shared, passkeyEnvelope };
  }

  return {
    ...shared,
    deviceEnvelope,
    ...(passkeyEnvelope === undefined ? {} : { passkeyEnvelope }),
  };
};
