import { assertEnrollmentContext } from '#shared/adapters/vault-protocol/trusted-device-enrollment/assert-enrollment-context';
import { encodeBoundedJson } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-bounded-json';
import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';
import type {
  EnrollmentContext,
  RequestResult,
  TrustedDeviceRequest,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const createTrustedDeviceRequest = async (
  context: EnrollmentContext,
): Promise<RequestResult> => {
  assertEnrollmentContext(context);
  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits'],
  );
  const request: TrustedDeviceRequest = {
    ...context,
    formatVersion: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.formatVersion,
    kind: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.kind,
    requestId: vaultProtocolUtils.toBase64(
      crypto.getRandomValues(new Uint8Array(32)),
    ),
    newEphemeralPublicKey: await crypto.subtle.exportKey(
      'jwk',
      keyPair.publicKey,
    ),
  };
  encodeBoundedJson(
    request,
    TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.maxRequestBytes,
  );
  // Keep the ephemeral private key in memory for the response step; only its public JWK is serialized.
  return { request, privateKey: keyPair.privateKey };
};
