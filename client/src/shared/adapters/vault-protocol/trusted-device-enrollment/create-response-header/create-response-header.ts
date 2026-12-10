import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';
import type {
  TrustedDeviceResponse,
  TrustedDeviceResponseHeader,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';

export const createResponseHeader = (
  response: Omit<TrustedDeviceResponse, 'ciphertext' | 'signature'>,
): TrustedDeviceResponseHeader => ({
  domain: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.domain,
  formatVersion: response.formatVersion,
  kind: response.kind,
  requestId: response.requestId,
  accountId: response.accountId,
  workspaceId: response.workspaceId,
  vaultId: response.vaultId,
  keyId: response.keyId,
  oldDeviceId: response.oldDeviceId,
  newDeviceId: response.newDeviceId,
  oldEphemeralPublicKey: response.oldEphemeralPublicKey,
  signingPublicKey: response.signingPublicKey,
  nonce: response.nonce,
});
