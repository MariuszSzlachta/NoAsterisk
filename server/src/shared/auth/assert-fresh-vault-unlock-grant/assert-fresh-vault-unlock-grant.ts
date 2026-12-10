import type { CurrentUserPayload } from '@shared/auth/current-user';
import { assertFreshInteractiveAuth } from '@shared/auth/assert-fresh-interactive-auth';
import { StepUpRequiredException } from '@shared/auth/step-up-required.exception';

export const assertFreshVaultUnlockGrant = (
  user: CurrentUserPayload,
  now = Date.now(),
): void => {
  assertFreshInteractiveAuth(user, now);
  if (
    user.vaultUnlockGrant === undefined ||
    user.vaultUnlockGrant.length === 0
  ) {
    throw new StepUpRequiredException();
  }
};
