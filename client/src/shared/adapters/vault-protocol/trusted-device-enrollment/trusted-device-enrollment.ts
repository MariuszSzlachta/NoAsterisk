import { createTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-request';
import { createTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-response';
import { decryptTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/decrypt-trusted-device-response';
import { isP256PublicJwk } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-p256-public-jwk';
import { parseTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/parse-trusted-device-request';
import { parseTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/parse-trusted-device-response';

export const trustedDeviceEnrollment = Object.freeze({
  createRequest: createTrustedDeviceRequest,
  createResponse: createTrustedDeviceResponse,
  decryptResponse: decryptTrustedDeviceResponse,
  parseRequest: parseTrustedDeviceRequest,
  parseResponse: parseTrustedDeviceResponse,
  isP256PublicJwk,
});
