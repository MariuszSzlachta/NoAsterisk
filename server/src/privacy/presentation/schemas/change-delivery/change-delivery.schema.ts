import { z } from 'zod';
import { privacyInputFields as fields } from '@privacy/presentation/schemas/privacy-input-fields';

export const changeDeliverySchema = z.strictObject({
  expectedVersion: fields.revision,
  change: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('Grant'), idempotencyKey: z.uuid() }),
    z.strictObject({ kind: z.literal('Revoke') }),
  ]),
});
