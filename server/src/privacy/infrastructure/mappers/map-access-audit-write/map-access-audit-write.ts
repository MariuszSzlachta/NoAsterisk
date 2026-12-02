import type { privacyDataAccessAudit } from '@shared/infrastructure/database/schema';
import type { DataAccessAuditEntry } from '@privacy/domain/ports/data-access-request-repository/types';

export const mapAccessAuditWrite = (
  requestId: string,
  version: number,
  entry: DataAccessAuditEntry,
): typeof privacyDataAccessAudit.$inferInsert => ({
  requestId,
  version,
  actorRef: entry.actorRef,
  action: entry.action,
  at: new Date(entry.at),
  idempotencyKey: entry.idempotencyKey,
  fingerprint: entry.fingerprint,
  packageRevision: entry.packageRevision,
  packageDigest: entry.packageDigest,
  generationVersion: entry.generationVersion,
});
