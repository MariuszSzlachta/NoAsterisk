import type { z } from 'zod';

import type { confirmationSchema } from '@vault-protocol/presentation/vault-enrollment.controller/confirmation-schema';
import type { finalizeSchema } from '@vault-protocol/presentation/vault-enrollment.controller/finalize-schema';
import type { prepareSchema } from '@vault-protocol/presentation/vault-enrollment.controller/prepare-schema';

export type PrepareDto = z.infer<typeof prepareSchema>;
export type FinalizeDto = z.infer<typeof finalizeSchema>;
export type ConfirmationDto = z.infer<typeof confirmationSchema>;
