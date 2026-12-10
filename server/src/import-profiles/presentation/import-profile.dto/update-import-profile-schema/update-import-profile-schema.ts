import { z } from 'zod';

import { anonymizationConfigSchema } from '@import-profiles/presentation/import-profile.dto/anonymization-config-schema';
import { columnMappingSchema } from '@import-profiles/presentation/import-profile.dto/column-mapping-schema';
import { parserConfigSchema } from '@import-profiles/presentation/import-profile.dto/parser-config-schema';

export const updateImportProfileSchema = z
  .object({
    name: z.string().min(1).max(255).optional(),
    columnMappings: z.array(columnMappingSchema).min(1).optional(),
    parserConfig: parserConfigSchema.optional(),
    anonymizationConfig: anonymizationConfigSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.columnMappings !== undefined ||
      data.parserConfig !== undefined ||
      data.anonymizationConfig !== undefined,
    { message: 'At least one field must be provided' },
  );
