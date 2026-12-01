# ADR-019: Retention of encrypted vault synchronization snapshots

Date: 2026-12-01

Status: **Accepted and implemented in `6d3628ea` (rollout pending)**

## Context

[ADR-012](./012-device-bound-vault-root-key-and-sync-chain.md) describes the
encrypted snapshot sync protocol. Before this change, the PostgreSQL repository
inserted a separate row for each accepted revision and normal reads returned
only the latest revision. A superseded snapshot could retain a transaction the
user removed before the next successful sync.

## Decision

1. The live application database retains one current encrypted synchronization
   snapshot per vault once a snapshot exists. A successful write replaces the
   current snapshot and removes superseded full snapshots in the same committed
   operation. Superseded snapshots have zero additional retention days in the
   live database.
2. Keep the existing authorization, signature verification, revision and
   predecessor checks. Serialize the replacement using the existing vault lock
   described in [ADR-017](./017-vault-postgres-lock-hierarchy.md). A failed,
   rejected or rolled-back write leaves the current snapshot available.
3. Preserve the client integrity and freshness guarantees in
   [ADR-012](./012-device-bound-vault-root-key-and-sync-chain.md) and
   [ADR-013](./013-independent-recovery-authority-and-enrollment-transcripts.md).
   A device that missed multiple revisions may recover using a checkpoint
   transferred directly from a second trusted device. The protocol is documented
   in the [retention design](../security/vault-sync-snapshot-retention-design.md)
   and requires zero server-side historical proof records.
   Keep the local data available if the device lacks an independent checkpoint.
4. Apply the same retention invariant to existing rows through a tested cleanup
   of superseded revisions. Account deletion and key rotation keep their
   established scope and authority rules.
5. The rule applies to live synchronization snapshots. Infrastructure backups,
   disaster recovery, logs and user-exported files have their own lifecycles.
   Confirm the actual deployment behavior before publishing this rule as effective
   in the privacy notice.

## Rationale

Synchronization uses the current accepted snapshot to restore a budget on an
authorized device. Older complete budget payloads have no identified purpose
in the current user-facing service. Removing them limits the number of copies
of deleted financial data while keeping the agreed restore behavior. The
storage-limitation principle in [GDPR Article 5(1)(e)](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
and the [EDPB guidance on Article 25](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_201904_dataprotection_by_design_and_by_default_v2.0_en.pdf#page=25)
support retaining data only for a documented need.

## Consequences

- A local deletion is reflected on the server when a new snapshot that omits
  the deleted data is accepted. An offline device may retain its own local
  record until it is reconciled or cleared.
- A failure to persist the next revision does not remove the last accepted
  revision. Sync and recovery remain subject to the existing session and
  account boundaries.
- The [active implementation plan](../plans/active/vault-sync-snapshot-retention.md)
  defines the design review, cleanup, deployment and verification sequence.
