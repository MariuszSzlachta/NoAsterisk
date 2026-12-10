import { createDeviceId } from '#shared/api/vault-protocol/device-id/create-device-id';
import { VAULT_DEVICE_ID_STORAGE_KEY } from '#shared/api/vault-protocol/persist-device-id/constants';

export const vaultDeviceId = Object.freeze({
  get: (): string => {
    const existing =
      typeof localStorage === 'undefined'
        ? null
        : localStorage.getItem(VAULT_DEVICE_ID_STORAGE_KEY);
    if (existing !== null && existing.length > 0) {
      return existing;
    }

    const deviceId = createDeviceId();
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VAULT_DEVICE_ID_STORAGE_KEY, deviceId);
    }

    return deviceId;
  },
});
