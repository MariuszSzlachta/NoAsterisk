import { apiClient } from '#shared/api';

export const vaultSecurity = Object.freeze({
  enableHighSecurity: async (request: {
    readonly vaultId: string;
    readonly keyId: string;
    readonly deviceId: string;
    readonly passkeyEnvelope: string;
  }): Promise<void> => {
    await apiClient.post('/users/me/vault/security/high-security/enable', {
      ...request,
      recoveryConfirmed: true,
    });
  },
  disableHighSecurity: async (request: {
    readonly vaultId: string;
    readonly keyId: string;
    readonly deviceId: string;
    readonly deviceEnvelope: string;
  }): Promise<void> => {
    await apiClient.post('/users/me/vault/security/high-security/disable', {
      vaultId: request.vaultId,
      keyId: request.keyId,
      deviceId: request.deviceId,
      deviceEnvelope: request.deviceEnvelope,
      recoveryConfirmed: true,
    });
  },
});
