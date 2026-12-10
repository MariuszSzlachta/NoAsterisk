import { apiClient } from '#shared/api';
import { vaultDevicesResponseSchema } from '#shared/api/vault-protocol/vault-devices-response-schema';

type VaultDevice = Awaited<
  ReturnType<typeof vaultDevicesResponseSchema.parse>
>[number];

export const vaultDevices = Object.freeze({
  list: async (signal?: AbortSignal): Promise<ReadonlyArray<VaultDevice>> => {
    const response = await apiClient.get(
      '/users/me/vault/devices',
      signal === undefined ? undefined : { signal },
    );
    const parsedResponse = vaultDevicesResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error('Invalid vault devices response');
    }

    return parsedResponse.data;
  },
  revoke: async (deviceId: string): Promise<void> => {
    if (deviceId.length === 0 || deviceId.length > 128) {
      throw new Error('Invalid device ID');
    }

    await apiClient.post(
      `/users/me/vault/devices/${encodeURIComponent(deviceId)}/revoke`,
      {},
    );
  },
});
