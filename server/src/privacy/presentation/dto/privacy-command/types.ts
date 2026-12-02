import type { z } from 'zod';
import type { openDataAccessSchema } from '@privacy/presentation/schemas/open-data-access';
import type { updateDataAccessSchema } from '@privacy/presentation/schemas/update-data-access';
import type { prepareDataAccessSchema } from '@privacy/presentation/schemas/prepare-data-access';
import type { changeDeliverySchema } from '@privacy/presentation/schemas/change-delivery';
import type { redeemDataAccessSchema } from '@privacy/presentation/schemas/redeem-data-access';

export type OpenDataAccessDto = z.infer<typeof openDataAccessSchema>;
export type UpdateDataAccessDto = z.infer<typeof updateDataAccessSchema>;
export type PrepareDataAccessDto = z.infer<typeof prepareDataAccessSchema>;
export type ChangeDeliveryDto = z.infer<typeof changeDeliverySchema>;
export type RedeemDataAccessDto = z.infer<typeof redeemDataAccessSchema>;
