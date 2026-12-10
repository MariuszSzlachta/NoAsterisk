import { z } from 'zod';

export const columnMappingSchema = z
  .object({
    sourceColumn: z.string().min(1),
    targetField: z.string().min(1),
    isRequired: z.boolean(),
  })
  .strict();
