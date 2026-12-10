import { BYTE_HEX_LENGTH } from '#shared/adapters/vault-protocol/recovery-code/byte-hex-length';
import { recoveryCodeHexadecimalPattern } from '#shared/adapters/vault-protocol/recovery-code/hexadecimal';

export const fromHex = (value: string): Uint8Array<ArrayBuffer> => {
  if (
    !recoveryCodeHexadecimalPattern.test(value) ||
    value.length % BYTE_HEX_LENGTH !== 0
  ) {
    throw new Error('Invalid recovery code');
  }

  return Uint8Array.from(
    { length: value.length / BYTE_HEX_LENGTH },
    (_, index) =>
      Number.parseInt(
        value.slice(index * BYTE_HEX_LENGTH, (index + 1) * BYTE_HEX_LENGTH),
        16,
      ),
  );
};
