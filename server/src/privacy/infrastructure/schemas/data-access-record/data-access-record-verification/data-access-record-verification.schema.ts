import { z } from 'zod';
import { referenceSchema } from '@privacy/infrastructure/schemas/data-access-record/reference';

export const dataAccessRecordVerificationSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('Verified'),
    method: referenceSchema,
    evidenceRef: referenceSchema,
    recipientRef: referenceSchema,
    accountId: z.uuid().optional(),
  }),
  z.object({
    kind: z.literal('Unconfirmed'),
    method: referenceSchema,
    evidenceRef: referenceSchema,
    recipientRef: referenceSchema,
  }),
]);
