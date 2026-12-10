import { stringifyJsonObject } from '#shared/adapters/vault-protocol/stringify-json-object';
import { encodeUtf8 } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-utf8';

export const encodeBoundedJson = (value: object, limit: number): string => {
  const encoded = stringifyJsonObject(value);
  if (encoded === undefined || encodeUtf8(encoded).length > limit) {
    throw new Error('Enrollment payload exceeds protocol limit');
  }

  return encoded;
};
