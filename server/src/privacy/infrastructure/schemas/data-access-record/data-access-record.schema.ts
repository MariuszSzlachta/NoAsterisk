import { z } from 'zod';

const reference = z.string().min(1);
const time = z.iso.datetime();
const source = z.enum([
  'Account',
  'Permissions',
  'Invitations',
  'Passkeys',
  'Devices',
  'Vault',
  'Logs',
  'Mail',
  'Copies',
]);
const revision = z.object({
  revision: z.number().int().positive(),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  decision: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('Full') }),
    z.object({ kind: z.enum(['Partial', 'Refused']), reason: reference }),
  ]),
});
const verificationEvidence = {
  method: reference,
  evidenceRef: reference,
  recipientRef: reference,
};

export const dataAccessRecordSchema = z.object({
  id: z.uuid(),
  openedAt: time,
  receivedAt: time,
  subjectRef: reference,
  requesterRef: reference,
  version: z.number().int().positive(),
  channel: z.enum(['PrivacyMailbox', 'Support', 'Other']),
  scope: z.array(source).min(1),
  state: z.enum([
    'Received',
    'Verification',
    'Collection',
    'Review',
    'Approved',
    'Delivered',
    'Closed',
  ]),
  verification: z
    .discriminatedUnion('kind', [
      z.object({
        kind: z.literal('Verified'),
        ...verificationEvidence,
        accountId: z.uuid().optional(),
      }),
      z.object({ kind: z.literal('Unconfirmed'), ...verificationEvidence }),
    ])
    .optional(),
  assessments: z.array(
    z.object({
      source,
      outcome: z.enum(['Found', 'NoMatch', 'NotApplicable', 'Unresolved']),
      checkedAt: time,
      searchedFrom: time,
      searchedThrough: time,
      evidenceRef: reference,
      limitation: z.string().optional(),
    }),
  ),
  extension: z
    .object({
      months: z.union([z.literal(1), z.literal(2)]),
      reason: reference,
      notifiedAt: time,
      evidenceRef: reference,
    })
    .optional(),
  draft: revision.optional(),
  approval: z
    .object({ package: revision, operatorId: z.uuid(), at: time })
    .optional(),
  delivery: z
    .object({
      revision: z.number().int().positive(),
      recipientRef: reference,
      at: time,
      evidenceRef: reference,
    })
    .optional(),
  closedAt: time.optional(),
});
