import type { EmptyVaultBootstrap } from '@vault-protocol/domain/ports/vault-bootstrap';
import { vaultBootstrapProtocol } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/vault-bootstrap-protocol';

export const mapEmptyVaultBootstrap = (
  deviceId: string,
): EmptyVaultBootstrap => ({
  status: 'empty',
  deviceId,
  ...vaultBootstrapProtocol,
});
