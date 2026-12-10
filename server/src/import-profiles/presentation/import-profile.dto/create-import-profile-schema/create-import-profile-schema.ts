import { z } from 'zod';

import { anonymizationConfigSchema } from '@import-profiles/presentation/import-profile.dto/anonymization-config-schema';
import { columnMappingSchema } from '@import-profiles/presentation/import-profile.dto/column-mapping-schema';
import { parserConfigSchema } from '@import-profiles/presentation/import-profile.dto/parser-config-schema';

export const createImportProfileSchema = z
  .object({
    name: z.string().min(1).max(255),
    columnMappings: z.array(columnMappingSchema).min(1),
    parserConfig: parserConfigSchema,
    anonymizationConfig: anonymizationConfigSchema,
  })
  .strict();
