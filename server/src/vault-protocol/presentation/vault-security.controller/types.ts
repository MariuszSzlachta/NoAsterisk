import type { z } from 'zod';

import type { disableSchema } from '@vault-protocol/presentation/vault-security.controller/disable-schema';
import type { enableSchema } from '@vault-protocol/presentation/vault-security.controller/enable-schema';

export type EnableDto = z.infer<typeof enableSchema>;
export type DisableDto = z.infer<typeof disableSchema>;
