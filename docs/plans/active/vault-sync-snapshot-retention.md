# Retain one current vault synchronization snapshot

Status: **Implemented in `6d3628ea` and verified locally (rollout pending)**
Decision: [ADR-019](../../adr/019-vault-sync-snapshot-retention.md)
Design and verification: [Vault sync snapshot retention](../../security/vault-sync-snapshot-retention-design.md)

## Objective and previous behavior

Keep one encrypted snapshot per initialized vault in the live application
database and remove superseded payloads when their replacement commits. Before
this change, the [snapshot repository](../../../server/src/vault-protocol/infrastructure/postgres-sync-snapshot.repository.ts)
inserted accepted revisions and returned only the latest through the sync API.
An older full snapshot could retain deleted transactions without providing a
user-accessible restore point.

The feature changes application snapshot retention. The
[account deletion and backup policy](../../guides/backend/account-deletion-retention.md)
continues to govern infrastructure backups and restored environments. Backup
expiry and log retention require the separate private operations record.

## Design review before implementation

The owner approved checkpoint recovery by QR from a second trusted device on
2026-12-01. The design record documents the selected continuity policy and
the local verification results. Deployed data cleanup requires separate approval.

1. Trace the snapshot read and write paths, new device enrollment, recovery,
   key rotation, device revocation and account deletion. Reproduce the behavior
   of a known device returning after at least two accepted revisions. Capture
   the current verification behavior with synthetic data.
2. Reconcile this change with the
   [checkpoint and rollback plan](./vault-v2-mvp/03-checkpoint-rollback-policy.md).
   The current device may verify that a higher revision points directly to its
   known predecessor. It cannot infer continuity across missing links from a
   revision number alone. An existing snapshot signature covers the ciphertext.
   Removing ciphertext from that signed input does not leave a proof that can
   be verified by the same signature. If historical proofs are required, define
   their signed format, trust anchor, maximum history, expiry and verified
   recovery behavior for a device outside that limit. Keep all superseded
   financial payloads outside the proposed proof history.
3. Present the selected design with its API changes if any, persistence model,
   error and reconciliation behavior, compatibility strategy, and acceptance
   tests for owner review before implementation or data deletion. Retain the
   existing API contract where the reviewed continuity design permits it.
   Preserve revision checks and the protection against silent overwrite.

## Implementation sequence

1. **Write path.** In the existing save transaction, under the vault lock from
   [ADR-017](../../adr/017-vault-postgres-lock-hierarchy.md), verify authorization,
   key context, signature, expected revision and predecessor as today. Persist
   the accepted replacement and remove superseded payloads for the same vault
   before committing. A conflict or invalid write performs no removal. A
   storage failure rolls back the replacement and removal together. Preserve
   existing acknowledgements and retry/reconciliation semantics.
2. **Existing data.** Rehearse a scoped cleanup in isolated PostgreSQL with
   synthetic vaults. Enumerate affected vaults, check the current revision under
   the same lock and retain the accepted current snapshot. Make cleanup
   idempotent and safe alongside synchronization, rotation and account
   deletion. Confirm that every serving writer enforces the invariant before
   cleanup in a deployed environment. Execute destruction of existing deployed
   data only after review and explicit authorization for that operation.
3. **Operations and copy.** Record revision counts and pass/fail evidence using
   technical counts only. Avoid financial payloads, ciphertext, keys and tokens
   in diagnostic output. Review restore procedures so a database backup cannot
   republish discarded revisions or reactivate removed accounts. Treat rollback
   as a code and compatibility decision because deleted live revisions will no
   longer be available there. Update the privacy notice once this behavior is
   confirmed for the release being described.

## Acceptance and evidence

| Scenario | Required result |
| --- | --- |
| First write and several accepted revisions | A vault with a snapshot has one full payload after each commit. Reads return the latest accepted revision and its verified metadata. |
| Remove a transaction and sync | The new snapshot omits the transaction. The superseded payload is absent from the live database after the replacement commits. |
| Stale revision, invalid signature or failure during replacement | A stale or invalid write is rejected. An injected rollback leaves the prior snapshot available and the candidate absent. |
| Concurrent writers or lost acknowledgement | One valid write wins for a base revision. A retry in the same session resends the original encrypted upload if the base is still current. Only an exact authenticated match acknowledges that upload. |
| Device offline for multiple revisions | A second trusted device can supply an independent checkpoint. The receiving device verifies the exact snapshot and preserves unsynchronized edits until the user exports them and confirms replacement. Without a trusted checkpoint, the local data stays available and sync stays paused. |
| Enrollment, recovery, rotation, revocation and account deletion | Each path preserves the existing authority and security boundaries. Key rotation and account removal preserve their existing data-lifecycle effects. |
| Historical data and backup restore | Cleanup keeps the correct live snapshot and is safe to repeat across vaults. The restore procedure checks the retention invariant and account deletions before the restored service becomes available. |

Use the focused client sync and vault tests, real isolated PostgreSQL
integration tests and a two-device browser test with synthetic data. Record
the checked release revision, test commands, results and any residual limits
before treating the rule as effective in privacy copy.
