import type { z } from 'zod';

import type { updateProfileSchema } from '@user-settings/presentation/dto/update-profile.dto/update-profile-schema';

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
