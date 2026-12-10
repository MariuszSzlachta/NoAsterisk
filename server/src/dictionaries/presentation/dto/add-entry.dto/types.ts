import type { z } from 'zod';

import type { addEntrySchema } from '@dictionaries/presentation/dto/add-entry.dto/add-entry-schema';

export type AddEntryDto = z.infer<typeof addEntrySchema>;
