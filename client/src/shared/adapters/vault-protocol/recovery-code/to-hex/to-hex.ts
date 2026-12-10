import { BYTE_HEX_LENGTH } from '#shared/adapters/vault-protocol/recovery-code/byte-hex-length';

export const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) =>
    byte.toString(16).padStart(BYTE_HEX_LENGTH, '0'),
  ).join('');
