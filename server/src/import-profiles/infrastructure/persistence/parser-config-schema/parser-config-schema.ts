import { z } from 'zod';

export const parserConfigSchema = z.object({
  delimiter: z.string(),
  hasHeader: z.boolean(),
  dateFormat: z.string(),
  encoding: z.string(),
});
