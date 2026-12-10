import { z } from 'zod';
import { dataAccessRecordRevisionSchema } from '@privacy/infrastructure/schemas/data-access-record/data-access-record-revision';
import { dataAccessRecordVerificationSchema } from '@privacy/infrastructure/schemas/data-access-record/data-access-record-verification';
import { referenceSchema } from '@privacy/infrastructure/schemas/data-access-record/reference';
import { sourceSchema } from '@privacy/infrastructure/schemas/data-access-record/source';
import { timeSchema } from '@privacy/infrastructure/schemas/data-access-record/time';

export const dataAccessRecordSchema = z.object({
  id: z.uuid(),
  openedAt: timeSchema,
  receivedAt: timeSchema,
  subjectRef: referenceSchema,
  requesterRef: referenceSchema,
  version: z.number().int().positive(),
  channel: z.enum(['PrivacyMailbox', 'Support', 'Other']),
  scope: z.array(sourceSchema).min(1),
  state: z.enum([
    'Received',
    'Verification',
    'Collection',
    'Review',
    'Approved',
    'Delivered',
    'Closed',
  ]),
  verification: dataAccessRecordVerificationSchema.optional(),
  assessments: z.array(
    z.object({
      source: sourceSchema,
      outcome: z.enum(['Found', 'NoMatch', 'NotApplicable', 'Unresolved']),
      checkedAt: timeSchema,
      searchedFrom: timeSchema,
      searchedThrough: timeSchema,
      evidenceRef: referenceSchema,
      limitation: z.string().optional(),
    }),
  ),
  extension: z
    .object({
      months: z.union([z.literal(1), z.literal(2)]),
      reason: referenceSchema,
      notifiedAt: timeSchema,
      evidenceRef: referenceSchema,
    })
    .optional(),
  draft: dataAccessRecordRevisionSchema.optional(),
  approval: z
    .object({
      package: dataAccessRecordRevisionSchema,
      operatorId: z.uuid(),
      at: timeSchema,
    })
    .optional(),
  delivery: z
    .object({
      revision: z.number().int().positive(),
      recipientRef: referenceSchema,
      at: timeSchema,
      evidenceRef: referenceSchema,
    })
    .optional(),
  closedAt: timeSchema.optional(),
});
