import type { z } from 'zod';

import type { bulkImportSchema } from '@dictionaries/presentation/dto/bulk-import.dto/bulk-import-schema';

export type BulkImportDto = z.infer<typeof bulkImportSchema>;
