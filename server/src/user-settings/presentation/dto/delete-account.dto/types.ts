import type { z } from 'zod';

import type { deleteAccountSchema } from '@user-settings/presentation/dto/delete-account.dto/delete-account-schema';

export type DeleteAccountDto = z.infer<typeof deleteAccountSchema>;
