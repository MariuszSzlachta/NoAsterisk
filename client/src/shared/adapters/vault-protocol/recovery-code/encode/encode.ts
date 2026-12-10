import { checksum } from '#shared/adapters/vault-protocol/recovery-code/checksum';
import { toHex } from '#shared/adapters/vault-protocol/recovery-code/to-hex';
import { VMK_BYTES } from '#shared/adapters/vault-protocol/recovery-code/vmk-bytes';

export const encodeRecoveryCode = async (vmk: Uint8Array): Promise<string> => {
  if (vmk.length !== VMK_BYTES) {
    throw new Error('Invalid VMK');
  }

  return toHex(vmk) + toHex(await checksum(vmk));
};
