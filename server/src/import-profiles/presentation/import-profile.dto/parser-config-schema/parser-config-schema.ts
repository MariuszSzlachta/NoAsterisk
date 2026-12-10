import { z } from 'zod';

export const parserConfigSchema = z
  .object({
    delimiter: z.string().min(1).max(10),
    hasHeader: z.boolean(),
    dateFormat: z.string().min(1),
    encoding: z.string().min(1),
  })
  .strict();
