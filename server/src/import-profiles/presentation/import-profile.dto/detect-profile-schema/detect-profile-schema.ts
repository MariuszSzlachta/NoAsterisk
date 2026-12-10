import { z } from 'zod';

export const detectProfileSchema = z
  .object({
    headers: z.array(z.string().min(1)).min(1),
  })
  .strict();
