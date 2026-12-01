# ADR-018: Automatic encrypted vault synchronization

Date: 2026-11-30

Status: **Accepted (implemented behavior)**

## Context

[ADR-011](./011-mvp-local-first-opaque-sync-boundary.md) recorded the original
manual synchronization model. Vault Protocol v2 introduced automatic uploads
after vault unlock, as described in the [v2 rollout plan](../plans/active/mvp-release/09b-device-bound-vault-and-sync-chain.md)
and the [v2 guide](../guides/frontend/vault-protocol-v2.md#snapshot-chain).
This record aligns the architecture decisions with the client and server
behavior inspected at revision `9dc3e031`.

## Decision

1. The browser remains the primary store for the user's budget. The import
   reads CSV content and masks transaction descriptions on the device. It
   sends no file or transaction rows to the server for those operations.
   Confirmed transactions can enter the encrypted snapshot after local save.
2. While the vault is unlocked, changes marked as pending schedule an
   automatic upload after a short debounce. The normal route enables this
   behavior on unlock. A separate action to enable uploads is absent from
   that route. The user can also start an upload in settings. Both paths use
   the same synchronization coordinator.
3. The client encrypts and signs a complete snapshot before upload. The
   snapshot contains transactions, categories, rules, budgets, period history
   and import history. The server stores ciphertext and protocol metadata,
   including the device identifier, revision, hashes, signature and creation
   time. Keys needed to read the financial content are available only on an
   authorized client.
4. An upload uses the observed revision and checks its predecessor. The server
   accepts a new revision only if the expected revision and predecessor still
   match. The automatic path leaves a newer remote revision intact.
   Pending local changes remain pending until an acknowledged upload covers
   them. The settings flow offers an explicit restore or a confirmed
   overwrite when it encounters a conflict. An authorized client decrypts
   and validates a downloaded snapshot before replacing local collections.
5. The automatic trigger stops scheduling on lock. The coordinator checks the
   active vault session and cancels in-flight client requests if that session
   ends. A revision the server has already accepted remains subject to the
   server's retention and deletion rules.

This decision supersedes ADR-011's manual-only scheduling in decision items 4
and 6. ADR-011 remains the source for local financial persistence and the
boundary against server-readable financial rows. [ADR-012](./012-device-bound-vault-root-key-and-sync-chain.md)
governs device-bound keys and snapshot validation.

## Consequences

- Users can access their changes on another authorized device after a
  successful upload and restore. A network failure can leave newer changes
  available only in the originating browser until an upload succeeds.
- A local deletion changes what the next snapshot contains. The server inserts
  new revisions, so a successful upload does not by itself delete older
  revisions. Clearing a browser also leaves remote revisions and independently
  stored copies outside the operation. Retention and deletion of historical
  revisions and infrastructure backups require separate rules for the
  deployed service.
- Any description of the current service must disclose both the automatic
  upload trigger and the local CSV processing boundary.

## Implementation evidence

- [Vault route](../../client/src/app/routing/RequireVault/RequireVault.tsx)
  and [automatic sync hook](../../client/src/app/routing/useVaultAutomaticSync/useVaultAutomaticSync.ts)
  for the unlocked-state trigger and change debounce.
- [Client coordinator](../../client/src/features/user-settings/api/synchronize-vault/synchronize-vault.ts)
  and [its tests](../../client/src/features/user-settings/api/synchronize-vault/synchronize-vault.spec.ts)
  for encryption before upload, revision conflicts, acknowledgement and
  session invalidation.
- [Snapshot repository](../../server/src/vault-protocol/infrastructure/postgres-sync-snapshot.repository.ts)
  and [snapshot schema](../../server/src/shared/infrastructure/database/schema/vault-sync-snapshots.schema.ts)
  for conditional writes, stored metadata and separate revisions.
