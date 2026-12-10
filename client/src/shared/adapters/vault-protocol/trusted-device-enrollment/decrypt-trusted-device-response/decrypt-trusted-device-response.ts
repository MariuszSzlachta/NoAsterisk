import { copyBytesToArrayBuffer } from '#shared/adapters/vault-protocol/trusted-device-enrollment/copy-bytes-to-array-buffer';
import { createResponseHeader } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-response-header';
import { createSignaturePayload } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-signature-payload';
import { deriveTransferKey } from '#shared/adapters/vault-protocol/trusted-device-enrollment/derive-transfer-key';
import { encodeUtf8 } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-utf8';
import { importEphemeralPublicKey } from '#shared/adapters/vault-protocol/trusted-device-enrollment/import-ephemeral-public-key';
import { parseTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/parse-trusted-device-response';
import type {
  EnrollmentContext,
  TrustedDeviceRequest,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';
import { omitProperty } from '#shared/lib/omit-property';

export const decryptTrustedDeviceResponse = async (
  responseValue: object,
  request: TrustedDeviceRequest,
  privateKey: CryptoKey,
  expectedSigningPublicKey: JsonWebKey,
): Promise<Uint8Array> => {
  const response = parseTrustedDeviceResponse(responseValue);
  const context: EnrollmentContext = {
    accountId: request.accountId,
    workspaceId: request.workspaceId,
    vaultId: request.vaultId,
    keyId: request.keyId,
    oldDeviceId: request.oldDeviceId,
    newDeviceId: request.newDeviceId,
  };
  if (
    response.requestId !== request.requestId ||
    response.accountId !== context.accountId ||
    response.workspaceId !== context.workspaceId ||
    response.vaultId !== context.vaultId ||
    response.keyId !== context.keyId ||
    response.oldDeviceId !== context.oldDeviceId ||
    response.newDeviceId !== context.newDeviceId ||
    vaultProtocolUtils.canonicalize(response.signingPublicKey) !==
      vaultProtocolUtils.canonicalize(expectedSigningPublicKey)
  ) {
    throw new Error('Trusted-device response context mismatch');
  }

  const signer = await crypto.subtle.importKey(
    'jwk',
    expectedSigningPublicKey,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify'],
  );
  const unsignedResponse = omitProperty(response, 'signature');
  const valid = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    signer,
    copyBytesToArrayBuffer(vaultProtocolUtils.fromBase64(response.signature)),
    copyBytesToArrayBuffer(createSignaturePayload(unsignedResponse)),
  );
  if (!valid) {
    throw new Error('Trusted-device response signature failed');
  }

  const oldPublicKey = await importEphemeralPublicKey(
    response.oldEphemeralPublicKey,
  );
  const key = await deriveTransferKey(
    privateKey,
    oldPublicKey,
    request.requestId,
    context,
  );
  const vmk = new Uint8Array(
    await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: copyBytesToArrayBuffer(
          vaultProtocolUtils.fromBase64(response.nonce),
        ),
        additionalData: copyBytesToArrayBuffer(
          encodeUtf8(
            vaultProtocolUtils.canonicalize(
              createResponseHeader(unsignedResponse),
            ),
          ),
        ),
      },
      key,
      copyBytesToArrayBuffer(
        vaultProtocolUtils.fromBase64(response.ciphertext),
      ),
    ),
  );
  if (vmk.length !== vaultProtocolConstants.vmkLength) {
    // Invalid decrypted key material must be cleared before it leaves this boundary.
    vmk.fill(0);
    throw new Error('Invalid transferred VMK');
  }

  // The caller now owns this validated key material and is responsible for clearing it.
  return vmk;
};
