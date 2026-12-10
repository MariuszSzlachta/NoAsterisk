import type { z } from 'zod';

import type { updatePreferencesSchema } from '@user-settings/presentation/dto/update-preferences.dto/update-preferences-schema';

export type UpdatePreferencesDto = z.infer<typeof updatePreferencesSchema>;
