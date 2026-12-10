import type { VaultDeviceSummary } from '@vault-protocol/domain/ports/vault-device/types';

export interface VaultDeviceRepository {
  list(
    userId: string,
    workspaceId: string,
  ): Promise<ReadonlyArray<VaultDeviceSummary>>;
  revoke(userId: string, workspaceId: string, deviceId: string): Promise<void>;
}
