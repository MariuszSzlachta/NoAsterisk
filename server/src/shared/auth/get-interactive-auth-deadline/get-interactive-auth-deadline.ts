import { assertFreshInteractiveAuth } from '@shared/auth/auth-freshness';
import { interactiveAuthMaxAgeMs } from '@shared/auth/interactive-auth-window';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { StepUpRequiredException } from '@shared/auth/step-up-required.exception';

export const getInteractiveAuthDeadline = (
  user: CurrentUserPayload,
): number => {
  assertFreshInteractiveAuth(user);
  if (user.authTime === undefined) {
    throw new StepUpRequiredException();
  }

  return user.authTime + interactiveAuthMaxAgeMs;
};
