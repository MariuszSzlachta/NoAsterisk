import { isBoundId } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-bound-id';
import type { EnrollmentContext } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';

export const assertEnrollmentContext = (context: EnrollmentContext): void => {
  for (const value of [
    context.accountId,
    context.workspaceId,
    context.vaultId,
    context.keyId,
    context.oldDeviceId,
    context.newDeviceId,
  ]) {
    if (!isBoundId(value)) {
      throw new Error('Invalid enrollment context');
    }
  }
};
