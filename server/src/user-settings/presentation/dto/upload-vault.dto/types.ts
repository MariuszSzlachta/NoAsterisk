import type { z } from 'zod';

import type { uploadVaultSchema } from '@user-settings/presentation/dto/upload-vault.dto/upload-vault-schema';

export type UploadVaultDto = z.infer<typeof uploadVaultSchema>;
