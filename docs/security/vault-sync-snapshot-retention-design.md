# Vault sync snapshot retention

Status: QR recovery approved by the owner and implemented in the feature
worktree. Production rollout and existing-data cleanup require separate
authorization. Reviewed base: `f33233af` (`develop`).

## Behavior before this change

- `GET /users/me/vault/sync/:vaultId` returns the latest snapshot on the current
  key. `PUT` uses `If-Match` for the expected revision. PostgreSQL takes the
  ADR-017 vault lock, checks the active device and key, verifies the signature,
  compares the revision and predecessor, verifies the envelope hash and inserts
  a new row. The in-memory repository already holds one snapshot per vault.
- Automatic sync treats a changed remote snapshot as a conflict. Manual force
  and cloud restore still enforce the local revision and predecessor hash.
  A device at revision 1 rejects a valid revision 3 linked to revision 2.
  The API exposes only revision 3 even when revision 2 remains in PostgreSQL.
  The colocated verifier test exercises both the rejection at revision 1 and
  successful verification against the immediate predecessor, using real crypto.
- Trusted-device enrollment and recovery stage a verified remote restore when
  local records are unavailable. A clean profile without a checkpoint has the
  freshness limit described in ADR-013. The recovery code establishes enrollment
  authority. It does not carry a snapshot revision or hash.
- Revocation blocks new writes by the revoked device. Its previously accepted
  current snapshot stays readable. Both rotation paths delete the vault's old
  snapshots and change the key context. Account deletion removes snapshots via
  the vault or device foreign keys, depending on deletion scope.

## Continuity policy

Retain the latest full snapshot and keep zero server-side historical proofs.
The legacy signature covers the ciphertext, and a detached copy of its header
and signature cannot authenticate a historical transition. Keep the existing
snapshot format and HTTP contract. Check same-revision identity and verify an
adjacent revision against its direct predecessor. Require explicit recovery for
a gap, including one where the claimed predecessor matches but the revision
number skips an entry.

For a gap, let the user obtain a checkpoint directly from an unlocked, enrolled
device they trust. The issuing device reads its persisted verified checkpoint,
rereads the current remote snapshot and verifies an exact revision/hash match,
signature, scope and AEAD before issuing a response. The user transfers it
directly between the two devices using a QR ceremony. The transfer's trust
anchor is the screen of the independently trusted issuing device under the
user's control. The server supplies neither the checkpoint nor the trust anchor.
Both devices must be enrolled on the current vault key. In browsers without
camera scanning, transfer the same request and response as text directly between
the two trusted devices.

Use a bounded, versioned response containing the account, workspace, vault and
key identifiers, destination device identifier, one-use random challenge from
the destination and the exact revision and SHA-256 envelope hash. Limit the
ceremony to one pending challenge for five minutes and cap the response at 2 KiB.
Invalidate it on cancellation or scope change. The response carries neither
financial data nor vault or recovery secrets. Before accepting it, verify the
challenge and full scope, reject a lower revision or an equal revision with a
different hash, and require the current remote envelope to match the checkpoint
exactly and pass the existing binding, signature, AEAD and payload checks. If
the remote advanced during the ceremony, retry with a new checkpoint. The
checkpoint establishes an independently witnessed state for recovery. It does
not establish intervening chain history or prove global freshness.

Expose a distinct recovery-required result in manual and automatic sync. Keep
the dirty marker, local records and original floor until the user resolves the
conflict. A clean local vault may adopt the verified remote snapshot through the
existing guarded restore transaction after confirmation. A dirty local vault
must keep its records until the user explicitly confirms restore after preserving
their edits, for example through the existing local export. That export is a
plaintext file and requires the same handling as other financial exports.
Checkpoint receipt alone must never rebase a dirty vault or enable a write.
With no independently trusted device available, keep gap recovery blocked and
the local vault usable. Recovery-code enrollment on a clean profile retains the
existing ADR-013 freshness limit. It must not bypass an existing local floor.

## Persistence and rollout

After the existing CAS validations succeed, insert the replacement and delete
lower revisions of the same vault in the same PostgreSQL transaction under the
ADR-017 lock. A no-op insert returns conflict before any deletion. Keep the
existing acknowledgement. For a lost acknowledgement, keep the exact encrypted
upload in memory for the active session. If the same base is still current,
send the same upload. On a conflict, read the current snapshot again. A freshly
verified exact match for the attempted revision and hash acknowledges only the
mutation generation included in that upload. A vault lock or a local restore
that changes the sync floor or clears the dirty state discards the cached upload.
Any other remote snapshot follows the existing conflict path. A stale retry
cannot remove the accepted row. Keep the existing unique revision index through
rollout so mixed-version servers retain their existing CAS contract.

Release recovery-capable clients before enabling retention. Existing envelopes
and local floors remain valid. Older clients keep their existing one-step and
fail-closed gap behavior, and need the updated client for checkpoint recovery.
After every serving writer enforces retention, run a separately authorized,
idempotent cleanup. Enumerate vault IDs, then take the same advisory lock and
re-read each vault and its current-key snapshot in a short transaction. Delete
only lower revisions scoped to that vault. A missing vault is a no-op. Stop and
report anomalous key or revision state before deleting rows for that vault.
Rotation and cleanup serialize on the same lock. Account deletion cascades;
cleanup neither inserts rows nor recreates a deleted vault. Record only counts
and pass/fail evidence. A restored database stays offline until account
deletions have been applied and the snapshot invariant checked. Previously
deleted live rows can be present in infrastructure backups until backup expiry.

After every serving writer enforces retention and the target has separate
approval, set the authorized PostgreSQL connection configuration (`PGHOST`,
`PGDATABASE`, `PGUSER` and other connection settings as needed) and run this
command from `server/`:

```sh
npx tsx scripts/prune-vault-snapshot-history.ts --apply
```

Record the counts of candidate vaults, deleted rows and failures. Repeat the
command to verify that there are zero candidates. Resolve any failed vault
before release closeout. Before opening a restored environment to traffic,
verify the account-deletion record and the snapshot invariant. Count vaults with
more than one snapshot and snapshots outside the vault's current key. Both
counts must be zero. Roll back by selecting a compatible application release.
An application rollback cannot restore removed payloads.

## Acceptance before enabling retention

- Isolated PostgreSQL exercises first write and repeated replacement, a deleted
  synthetic transaction, stale writes and invalid signatures, and an injected
  delete failure that rolls back the insert. Race two writers, a lost-ack retry,
  cleanup against sync and rotation, and cleanup against account deletion.
- Test cleanup twice on multiple vaults with historic rows, including a rotated
  or deleted vault and another vault with an unaffected current row. Verify
  enrollment, recovery and reading a previously accepted snapshot after signer
  revocation. Verify that revoked devices still cannot write.
- In a two-device browser test, advance 1 → 2 → 3 while device A is offline.
  Exercise successful recovery using the witnessed checkpoint and confirm that
  no automatic upload overwrites the remote and no dirty local data is discarded.
  Exercise a missing, expired, wrong-scope, forked or advanced checkpoint and
  cancellation or concurrent edits before persistence. Verify that an unchanged
  and an adjacent remote snapshot still follow the existing paths.
- Record the verified release revision and results before updating the privacy
  notice. Deployment, existing-data cleanup and operational restore evidence
  each require the decision or authorization described in the development plan.

## Local verification

- Client unit suite with three workers passed 3,194 tests. Server unit suite
  passed 612 tests. Client lint, app and vault test TypeScript checks, and the
  server build passed.
- The PostgreSQL integration suite passed 65 tests on a temporary PostgreSQL
  16.16 cluster. The cleanup command removed 3 historical rows across 2
  candidate vaults in a fixture with 3 vaults. The second pass found zero
  candidates and zero failures.
- The Playwright vault suite passed 9 tests. Two separate Chromium profiles
  displayed the request and response QR codes and used the direct text option
  for transfer. The browser test checked omitted writes before recovery,
  rejected a mismatched key, verified the local export and confirmed that
  synchronization resumed at the next revision.
- The full frontend gate reports the pre-existing feature-boundary and
  strict TypeScript violations. Physical camera scanning and operational
  backup restoration were outside the local rehearsal.
- The pre-merge review reran PostgreSQL and Chromium verification and added
  regression tests for retransmission during an earlier write and invalidation
  after a local restore. The frontend gate diagnostics matched the earlier run.
