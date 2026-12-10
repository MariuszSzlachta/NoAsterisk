import { vaultProtocolBase64Pattern } from '@vault-protocol/infrastructure/base64-pattern';

export const decodeServerShareBase64Field = (
  value: string,
  expectedLength: number,
  label: string,
): Buffer => {
  if (
    value.length > 4 * Math.ceil(expectedLength / 3) ||
    !vaultProtocolBase64Pattern.test(value)
  ) {
    throw new Error(`Invalid ${label}`);
  }

  const decoded = Buffer.from(value, 'base64');
  if (decoded.length !== expectedLength) {
    throw new Error(`Invalid ${label}`);
  }

  return decoded;
};
