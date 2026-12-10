import { z } from 'zod';

export const columnMappingsSchema = z.array(
  z.object({
    sourceColumn: z.string(),
    targetField: z.string(),
    isRequired: z.boolean(),
  }),
);
