import type { VaultBootstrap } from '@vault-protocol/domain/ports/vault-bootstrap/types';

export interface VaultBootstrapRepository {
  get(
    userId: string,
    workspaceId: string,
    deviceId: string,
  ): Promise<VaultBootstrap>;
}
