import { encodeRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/encode';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

export const createRecoveryCode = async (): Promise<{
  readonly code: string;
  readonly vmk: Uint8Array;
}> => {
  const vmk = vaultProtocol.generateVmk();
  return { code: await encodeRecoveryCode(vmk), vmk };
};
