import { createResponseHeader } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-response-header';
import { encodeUtf8 } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-utf8';
import type { TrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const createSignaturePayload = (
  response: Omit<TrustedDeviceResponse, 'signature'>,
): Uint8Array =>
  encodeUtf8(
    vaultProtocolUtils.canonicalize({
      ...createResponseHeader(response),
      ciphertext: response.ciphertext,
    }),
  );
