import { checksum } from '#shared/adapters/vault-protocol/recovery-code/checksum';
import { fromHex } from '#shared/adapters/vault-protocol/recovery-code/from-hex';
import { RECOVERY_HEX_LENGTH } from '#shared/adapters/vault-protocol/recovery-code/recovery-hex-length';
import { toHex } from '#shared/adapters/vault-protocol/recovery-code/to-hex';
import { VMK_BYTES } from '#shared/adapters/vault-protocol/recovery-code/vmk-bytes';

export const restoreRecoveryCode = async (
  code: string,
): Promise<Uint8Array<ArrayBuffer>> => {
  if (code.length !== RECOVERY_HEX_LENGTH) {
    throw new Error('Invalid recovery code');
  }

  const bytes = fromHex(code);
  const vmk = bytes.slice(0, VMK_BYTES);
  const expected = await checksum(vmk);
  const received = bytes.slice(VMK_BYTES);
  if (toHex(expected) !== toHex(received)) {
    throw new Error('Invalid recovery code');
  }

  return vmk;
};
