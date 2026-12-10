import { passkeyAuthInputLimits } from '@vault-protocol/presentation/passkey-auth.controller/passkey-auth-input-limits';
import { z } from 'zod';

export const encodedFieldSchema = z
  .string()
  .min(1)
  .max(passkeyAuthInputLimits.encodedField);
