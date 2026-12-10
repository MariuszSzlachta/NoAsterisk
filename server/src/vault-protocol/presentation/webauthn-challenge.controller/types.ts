import type { WebauthnChallengeHandler } from '@vault-protocol/application/webauthn-challenge.handler';
import type { z } from 'zod';

import type { challengeSchema } from '@vault-protocol/presentation/webauthn-challenge.controller/challenge-schema';

export type ChallengeDto = z.infer<typeof challengeSchema>;
export type WebauthnChallengeResult = Awaited<
  ReturnType<WebauthnChallengeHandler['create']>
>;
