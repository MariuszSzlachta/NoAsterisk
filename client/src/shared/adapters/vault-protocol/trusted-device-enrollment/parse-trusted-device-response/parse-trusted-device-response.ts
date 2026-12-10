import { isBoundId } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-bound-id';
import { isP256PublicJwk } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-p256-public-jwk';
import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';
import type { TrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const parseTrustedDeviceResponse = (
  value: object,
): TrustedDeviceResponse => {
  if (
    !vaultProtocolUtils.isRecord(value) ||
    !vaultProtocolUtils.hasOnlyKeys(value, [
      'accountId',
      'ciphertext',
      'formatVersion',
      'keyId',
      'kind',
      'newDeviceId',
      'nonce',
      'oldDeviceId',
      'oldEphemeralPublicKey',
      'requestId',
      'signature',
      'signingPublicKey',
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
    typeof value.oldEphemeralPublicKey !== 'object' ||
    value.oldEphemeralPublicKey === null ||
    Array.isArray(value.oldEphemeralPublicKey) ||
    !vaultProtocolUtils.isRecord(value.oldEphemeralPublicKey) ||
    !isP256PublicJwk(value.oldEphemeralPublicKey) ||
    typeof value.signingPublicKey !== 'object' ||
    value.signingPublicKey === null ||
    Array.isArray(value.signingPublicKey) ||
    !vaultProtocolUtils.isRecord(value.signingPublicKey) ||
    !isP256PublicJwk(value.signingPublicKey) ||
    typeof value.nonce !== 'string' ||
    typeof value.ciphertext !== 'string' ||
    typeof value.signature !== 'string' ||
    value.nonce.length > 64 ||
    value.ciphertext.length >
      Math.ceil(
        (TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.maxResponseBytes * 4) / 3,
      ) ||
    value.signature.length > 512
  ) {
    throw new Error('Invalid trusted-device response');
  }

  const nonce = vaultProtocolUtils.fromBase64(value.nonce);
  if (nonce.length !== vaultProtocolConstants.nonceLength) {
    throw new Error('Invalid trusted-device response');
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
    oldEphemeralPublicKey: value.oldEphemeralPublicKey,
    signingPublicKey: value.signingPublicKey,
    nonce: value.nonce,
    ciphertext: value.ciphertext,
    signature: value.signature,
  };
};
