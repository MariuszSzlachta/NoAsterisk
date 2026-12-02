import { z } from 'zod';
import { privacyInputFields as fields } from '@privacy/presentation/schemas/privacy-input-fields';

export const updateDataAccessSchema = z.strictObject({
  expectedVersion: fields.revision,
  update: z.discriminatedUnion('action', [
    z.strictObject({ action: z.literal('BeginVerification') }),
    z.strictObject({
      action: z.literal('Verify'),
      verification: z.discriminatedUnion('kind', [
        z.strictObject({
          kind: z.literal('Verified'),
          method: fields.ref,
          evidenceRef: fields.ref,
          recipientRef: fields.ref,
          accountId: z.uuid().optional(),
        }),
        z.strictObject({
          kind: z.literal('Unconfirmed'),
          method: fields.ref,
          evidenceRef: fields.ref,
          recipientRef: fields.ref,
        }),
      ]),
    }),
    z.strictObject({
      action: z.literal('Extend'),
      extension: z.strictObject({
        months: z.union([z.literal(1), z.literal(2)]),
        reason: fields.explanation,
        notifiedAt: fields.time,
        evidenceRef: fields.ref,
      }),
    }),
    z.strictObject({
      action: z.literal('AssessSource'),
      assessment: z.strictObject({
        source: fields.externalSource,
        outcome: z.enum(['Found', 'NoMatch', 'NotApplicable', 'Unresolved']),
        checkedAt: fields.time,
        searchedFrom: fields.time,
        searchedThrough: fields.time,
        evidenceRef: fields.ref,
        limitation: fields.explanation.optional(),
      }),
    }),
    z.strictObject({
      action: z.literal('ChangeScope'),
      scope: z.array(fields.source).min(1).max(9),
    }),
    z.strictObject({
      action: z.literal('Approve'),
      revision: fields.revision,
      digest: fields.digest,
    }),
    z.strictObject({ action: z.literal('Close') }),
  ]),
});
