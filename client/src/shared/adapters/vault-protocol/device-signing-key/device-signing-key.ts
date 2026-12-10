import { exportPublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/export-public-jwk';
import { generateDeviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key/generate-device-signing-key';
import { importPublicJwk } from '#shared/adapters/vault-protocol/device-signing-key/import-public-jwk';

export const deviceSigningKey = Object.freeze({
  generate: generateDeviceSigningKey,
  exportPublicJwk,
  importPublicJwk,
});
