import { apiClient } from '#shared/api';
import { isRotateVaultResponse } from '#shared/api/vault-protocol/rotate-vault/is-rotate-vault-response';
import type {
  RotateVaultInput,
  RotateVaultResponse,
} from '#shared/api/vault-protocol/rotate-vault/types';

export const rotateVault = Object.freeze({
  rotate: async (input: RotateVaultInput): Promise<RotateVaultResponse> => {
    if (
      input.vaultId.length === 0 ||
      input.deviceId.length === 0 ||
      input.currentKeyId.length === 0 ||
      input.nextKeyId.length === 0 ||
      input.idempotencyKey.length === 0 ||
      input.envelope.length === 0 ||
      (input.passkeyEnvelope !== undefined &&
        input.passkeyEnvelope.length === 0)
    ) {
      throw new Error('Invalid vault rotation input');
    }

    const response = await apiClient.post('/users/me/vault/rotate', {
      ...input,
      recoveryConfirmed: true,
    });
    if (!isRotateVaultResponse(response)) {
      throw new Error('Invalid vault rotation response');
    }

    return response;
  },
});
