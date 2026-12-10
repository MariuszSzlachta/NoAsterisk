import type { EnrollmentRequiredVaultBootstrap } from '@vault-protocol/domain/ports/vault-bootstrap';
import { vaultBootstrapProtocol } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/vault-bootstrap-protocol';
import type { EnrollmentRequiredVaultBootstrapInput } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/types';

export const mapEnrollmentRequiredVaultBootstrap = ({
  deviceId,
  vaultId,
  keyId,
  recoveryPublicKey,
}: EnrollmentRequiredVaultBootstrapInput): EnrollmentRequiredVaultBootstrap => ({
  status: 'enrollment-required',
  deviceId,
  vaultId,
  ...vaultBootstrapProtocol,
  ...(keyId === undefined ? {} : { keyId }),
  ...(recoveryPublicKey === null || recoveryPublicKey === undefined
    ? {}
    : { recoveryPublicKey }),
});
