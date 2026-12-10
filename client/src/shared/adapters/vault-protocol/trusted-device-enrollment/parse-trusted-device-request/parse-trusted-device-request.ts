import { isBoundId } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-bound-id';
import { isP256PublicJwk } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-p256-public-jwk';
import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';
import type { TrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const parseTrustedDeviceRequest = (
  value: object,
): TrustedDeviceRequest => {
  if (
    !vaultProtocolUtils.isRecord(value) ||
    !vaultProtocolUtils.hasOnlyKeys(value, [
      'accountId',
      'formatVersion',
      'keyId',
      'kind',
      'newDeviceId',
      'newEphemeralPublicKey',
      'oldDeviceId',
      'requestId',
      'vaultId',
      'workspaceId',
    ]) ||
    value.formatVersion !== TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.formatVersion ||
    value.kind !== TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.kind ||
    typeof value.accountId !== 'string' ||
    !isBoundId(value.accountId) ||
    typeof value.workspaceId !== 'string' ||
    !isBoundId(value.workspaceId) ||
    typeof value.vaultId !== 'string' ||
    !isBoundId(value.vaultId) ||
    typeof value.keyId !== 'string' ||
    !isBoundId(value.keyId) ||
    typeof value.oldDeviceId !== 'string' ||
    !isBoundId(value.oldDeviceId) ||
    typeof value.newDeviceId !== 'string' ||
    !isBoundId(value.newDeviceId) ||
    typeof value.requestId !== 'string' ||
    !isBoundId(value.requestId) ||
    typeof value.newEphemeralPublicKey !== 'object' ||
    value.newEphemeralPublicKey === null ||
    Array.isArray(value.newEphemeralPublicKey) ||
    !vaultProtocolUtils.isRecord(value.newEphemeralPublicKey) ||
    !isP256PublicJwk(value.newEphemeralPublicKey)
  ) {
    throw new Error('Invalid trusted-device request');
  }

  return {
    accountId: value.accountId,
    workspaceId: value.workspaceId,
    vaultId: value.vaultId,
    keyId: value.keyId,
    oldDeviceId: value.oldDeviceId,
    newDeviceId: value.newDeviceId,
    formatVersion: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.formatVersion,
    kind: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.kind,
    requestId: value.requestId,
    newEphemeralPublicKey: value.newEphemeralPublicKey,
  };
};
