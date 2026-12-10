import { z } from 'zod';

export const anonymizationConfigSchema = z
  .object({
    fieldsToAnonymize: z.array(z.string().min(1)).min(1),
    strategy: z.enum(['Hash', 'Mask', 'Remove']),
  })
  .strict();
