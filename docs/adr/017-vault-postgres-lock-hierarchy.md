# ADR-017: PostgreSQL lock hierarchy for vault mutations

Date: 2026-10-24

Status: **Accepted — implementation verified; independent security review pending**

## Context

Vault provisioning must prevent two concurrent first enrollments from creating
multiple vaults for one workspace. Mutations to an already provisioned vault
must serialize against one another, including rotation, enrollment, revocation,
security changes and sync snapshot updates. Some operations therefore need a
workspace lock as well as a vault lock, while others only need a vault lock.

## Decision

1. Use PostgreSQL transaction-scoped advisory locks.
2. Operations that need both scopes acquire the workspace setup lock first,
   using `vault-setup:<workspaceId>`, and then the vault lock, using
   `<vaultId>`.
3. Operations that only mutate an existing vault acquire its vault lock and do
   not acquire a workspace lock afterward. The workspace lock is reserved for
   workspace-level provisioning invariants; it is not a general lock for every
   operation in that workspace.
4. No operation may acquire a workspace lock after acquiring a vault lock. A
   future operation spanning multiple vaults must acquire the workspace lock
   first if needed, then vault locks in lexicographic vault-id order.
5. Keep the current shared vault lock key across enrollment, dual-root rotation,
   recovery registration, device/security mutation, legacy rotation and sync
   snapshot persistence so same-vault mutations remain serialized.

## Rationale

Initial enrollment creates the vault row and keyset, so it needs workspace
serialization before locking the target vault. Operations on an existing vault
do not create another vault in that workspace; the shared vault lock serializes
them with enrollment and with each other. Avoiding an unnecessary workspace
lock keeps unrelated vault operations from blocking one another. The order
also prevents a cycle between a transaction holding the workspace lock while
waiting for a vault and another transaction holding that vault while waiting
for the workspace.

## Consequences

- The signed-enrollment lock helper remains the only path that acquires both
  workspace and vault locks.
- Dual-root rotation and other existing-vault operations continue to use the
  vault lock only and must never add a later workspace lock.
- Repository integration tests must exercise lock waits, stale authority and
  expired authentication against a real isolated PostgreSQL instance.
- This ADR does not approve the vault protocol, deployment, data migration or
  release. Independent review and remaining failure/browser evidence are still
  required.

## Verification

The repository's isolated PostgreSQL integration command passed on 2026-10-24:
7 suites, 64 tests. This confirms the current lock-wait and transaction paths
covered by those tests; it is not independent security review.
