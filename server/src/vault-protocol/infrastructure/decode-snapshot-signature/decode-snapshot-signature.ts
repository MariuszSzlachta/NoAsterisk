import { vaultProtocolBase64Pattern } from '@vault-protocol/infrastructure/base64-pattern';

export const decodeSnapshotSignature = (
  value: string,
): Uint8Array<ArrayBuffer> => {
  if (!vaultProtocolBase64Pattern.test(value)) {
    throw new Error('Invalid snapshot signature');
  }

  return new Uint8Array(Buffer.from(value, 'base64'));
};
