import { z } from 'zod';
import { privacyInputFields as fields } from '@privacy/presentation/schemas/privacy-input-fields';

export const openDataAccessSchema = z.strictObject({
  receivedAt: fields.time,
  channel: z.enum(['PrivacyMailbox', 'Support', 'Other']),
  subjectRef: fields.ref,
  requesterRef: fields.ref,
  scope: z.array(fields.source).min(1).max(9),
});
