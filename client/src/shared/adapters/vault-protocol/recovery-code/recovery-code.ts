import { createRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/create';
import { encodeRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/encode';
import { restoreRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/restore';

export const recoveryCode = Object.freeze({
  create: createRecoveryCode,
  encode: encodeRecoveryCode,
  restore: restoreRecoveryCode,
});
