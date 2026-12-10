import { z } from 'zod';
import { dataAccessRecordDigestPattern } from '@privacy/infrastructure/schemas/data-access-record/digest-pattern';
import { referenceSchema } from '@privacy/infrastructure/schemas/data-access-record/reference';

export const dataAccessRecordRevisionSchema = z.object({
  revision: z.number().int().positive(),
  digest: z.string().regex(dataAccessRecordDigestPattern),
  decision: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('Full') }),
    z.object({ kind: z.enum(['Partial', 'Refused']), reason: referenceSchema }),
  ]),
});
