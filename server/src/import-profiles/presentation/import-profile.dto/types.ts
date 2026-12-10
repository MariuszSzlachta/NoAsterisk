import type { z } from 'zod';

import type { createImportProfileSchema } from '@import-profiles/presentation/import-profile.dto/create-import-profile-schema';
import type { detectProfileSchema } from '@import-profiles/presentation/import-profile.dto/detect-profile-schema';
import type { updateImportProfileSchema } from '@import-profiles/presentation/import-profile.dto/update-import-profile-schema';

export type CreateImportProfileDto = z.infer<typeof createImportProfileSchema>;
export type UpdateImportProfileDto = z.infer<typeof updateImportProfileSchema>;
export type DetectProfileDto = z.infer<typeof detectProfileSchema>;
