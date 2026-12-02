import type { privacyDataAccessAudit } from '@shared/infrastructure/database/schema';
import type { DataAccessAuditEntry } from '@privacy/domain/ports/data-access-request-repository/types';

export const mapAccessAuditRow = (
  row: typeof privacyDataAccessAudit.$inferSelect,
): DataAccessAuditEntry => ({
  actorRef: row.actorRef ?? undefined,
  action: row.action,
  at: row.at.toISOString(),
  idempotencyKey: row.idempotencyKey ?? undefined,
  fingerprint: row.fingerprint ?? undefined,
  packageRevision: row.packageRevision ?? undefined,
  packageDigest: row.packageDigest ?? undefined,
  generationVersion: row.generationVersion ?? undefined,
});
