import { z } from 'zod';
import { privacyInputFields as fields } from '@privacy/presentation/schemas/privacy-input-fields';

export const prepareDataAccessSchema = z.strictObject({
  expectedVersion: fields.revision,
  idempotencyKey: z.uuid(),
  decision: fields.decision,
  disclosure: z.strictObject({
    confirmation: z.enum([
      'ProcessesData',
      'DoesNotProcessData',
      'Undetermined',
    ]),
    purposes: z.array(fields.explanation).max(30),
    categories: z.array(fields.explanation).max(30),
    recipients: z.array(fields.explanation).max(30),
    retention: z.array(fields.explanation).max(30),
    rights: fields.explanation,
    complaintAndRemedy: fields.explanation,
    origins: z.array(fields.explanation).max(30),
    automatedDecisions: fields.explanation,
    transferSafeguards: fields.explanation,
  }),
  extracts: z
    .array(
      z.strictObject({
        source: fields.externalSource,
        text: z.string().trim().min(1).max(20000),
      }),
    )
    .max(3),
});
