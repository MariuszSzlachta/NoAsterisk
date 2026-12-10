import { recoveryCode } from '#shared/adapters/vault-protocol/recovery-code';

export const assertRecoveryMatchesVmk = async (
  vmk: Uint8Array,
  code: string,
): Promise<void> => {
  const recoveryVmk = await recoveryCode.restore(code);
  try {
    if (
      recoveryVmk.length !== vmk.length ||
      recoveryVmk.some((byte, index) => byte !== vmk[index])
    ) {
      throw new Error('Recovery confirmation failed');
    }
  } finally {
    recoveryVmk.fill(0);
  }
};
