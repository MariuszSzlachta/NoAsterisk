import { z } from 'zod';

export const anonymizationConfigSchema = z.object({
  fieldsToAnonymize: z.array(z.string()),
  strategy: z.string(),
});
