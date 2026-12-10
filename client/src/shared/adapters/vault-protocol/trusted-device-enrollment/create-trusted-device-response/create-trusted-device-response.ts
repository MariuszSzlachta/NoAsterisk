import { copyBytesToArrayBuffer } from '#shared/adapters/vault-protocol/trusted-device-enrollment/copy-bytes-to-array-buffer';
import { createResponseHeader } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-response-header';
import { createSignaturePayload } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-signature-payload';
import { deriveTransferKey } from '#shared/adapters/vault-protocol/trusted-device-enrollment/derive-transfer-key';
import { encodeBoundedJson } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-bounded-json';
import { encodeUtf8 } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-utf8';
import { importEphemeralPublicKey } from '#shared/adapters/vault-protocol/trusted-device-enrollment/import-ephemeral-public-key';
import { isP256PublicJwk } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-p256-public-jwk';
import { parseTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/parse-trusted-device-request';
import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';
import type {
  EnrollmentContext,
  TrustedDeviceResponse,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const createTrustedDeviceResponse = async (
  requestValue: object,
  vmk: Uint8Array,
  signingKeyPair: CryptoKeyPair,
  signingPublicKey: JsonWebKey,
): Promise<TrustedDeviceResponse> => {
  const request = parseTrustedDeviceRequest(requestValue);
  if (vmk.length !== vaultProtocolConstants.vmkLength) {
    throw new Error('VMK must contain 32 bytes');
  }

  if (!isP256PublicJwk(signingPublicKey)) {
    throw new Error('Invalid device signing key');
  }

  const newPublicKey = await importEphemeralPublicKey(
    request.newEphemeralPublicKey,
  );
  const oldKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits'],
  );
  const oldPublicKey = await crypto.subtle.exportKey(
    'jwk',
    oldKeyPair.publicKey,
  );
  const context: EnrollmentContext = {
    accountId: request.accountId,
    workspaceId: request.workspaceId,
    vaultId: request.vaultId,
    keyId: request.keyId,
    oldDeviceId: request.oldDeviceId,
    newDeviceId: request.newDeviceId,
  };
  const nonce = crypto.getRandomValues(
    new Uint8Array(vaultProtocolConstants.nonceLength),
  );
  const responseWithoutSignature: Omit<TrustedDeviceResponse, 'signature'> = {
    ...context,
    formatVersion: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.formatVersion,
    kind: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.kind,
    requestId: request.requestId,
    oldEphemeralPublicKey: oldPublicKey,
    signingPublicKey,
    nonce: vaultProtocolUtils.toBase64(nonce),
    ciphertext: '',
  };
  const key = await deriveTransferKey(
    oldKeyPair.privateKey,
    newPublicKey,
    request.requestId,
    context,
  );
  // VMK bytes are passed directly into AES-GCM; only ciphertext enters the response.
  const ciphertext = vaultProtocolUtils.toBase64(
    new Uint8Array(
      await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: copyBytesToArrayBuffer(nonce),
          additionalData: copyBytesToArrayBuffer(
            encodeUtf8(
              vaultProtocolUtils.canonicalize(
                createResponseHeader(responseWithoutSignature),
              ),
            ),
          ),
        },
        key,
        copyBytesToArrayBuffer(vmk),
      ),
    ),
  );
  const unsigned = { ...responseWithoutSignature, ciphertext };
  const signature = vaultProtocolUtils.toBase64(
    new Uint8Array(
      await crypto.subtle.sign(
        { name: 'ECDSA', hash: 'SHA-256' },
        signingKeyPair.privateKey,
        copyBytesToArrayBuffer(createSignaturePayload(unsigned)),
      ),
    ),
  );
  const response = { ...unsigned, signature };
  encodeBoundedJson(
    response,
    TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.maxResponseBytes,
  );
  return response;
};
