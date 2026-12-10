import { z } from 'zod';

import { rotationRecoveryPublicKeyPattern } from '#shared/adapters/vault-protocol/rotation-transcript';
import { rotationTranscriptFormat } from '#shared/adapters/vault-protocol/rotation-transcript/constants';

export const rotationPublicKeySchema = z
  .string()
  .length(rotationTranscriptFormat.recoveryPublicKeyLength)
  .regex(rotationRecoveryPublicKeyPattern);
