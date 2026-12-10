import type {
  VaultCheckpointRequest,
  VaultCheckpointResponse,
} from '#features/user-settings/model/vault-checkpoint-qr/types';

export const isVaultCheckpointResponseFor = (
  response: VaultCheckpointResponse,
  request: VaultCheckpointRequest,
): boolean =>
  response.accountId === request.accountId &&
  response.workspaceId === request.workspaceId &&
  response.vaultId === request.vaultId &&
  response.keyId === request.keyId &&
  response.destinationDeviceId === request.destinationDeviceId &&
  response.challenge === request.challenge;
