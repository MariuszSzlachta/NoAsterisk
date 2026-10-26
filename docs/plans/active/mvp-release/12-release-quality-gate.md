# Session 12: Run the Release Quality Gate

> **Stage timing update (2026-10-26):** The full Session 12 closure remains open
> and required for later release approval. Its full source-wide and operational
> evidence package does not block a limited owner-only synthetic-data deployment
> by itself. The exact Stage 1 prerequisites and post-deployment checks are in
> [Release gates by stage](../release-gates-by-stage.md).

## Objective

Turn the repository's scattered checks into one reproducible, non-mutating release gate and resolve or explicitly defer every failure before the release stage that depends on it. See [Release gates by stage](../release-gates-by-stage.md) for the current owner-only deployment scope.

**Prerequisites:** Sessions 02–11 complete

## Scope

1. Reconcile the old code-quality plan with the current tree. Remove items already completed and retain evidence for unresolved ones.
2. Pin runtime and development dependencies to exact versions across workspaces and update the lockfile consistently. Ignore regex strings when checking for `^`/`~` specifiers.
3. Run TypeScript, production builds, unit/integration tests and strict lint for every workspace.
4. Run client Playwright coverage for the core release flow in a deterministic local environment.
5. Search for `TODO`, `FIXME`, `HACK`, raw review annotations, accidental Polish prose in executable code, `any`, suppressed diagnostics and skipped tests. Fix release-impacting findings; document accepted deferrals with an owner and rationale.
6. Inspect browser persistence: no financial record may remain in `localStorage`, and raw IndexedDB rows may contain only encrypted envelopes and explicitly allowed technical metadata.
7. Run dependency/security audits and classify every finding by exploitability in this application. Do not blindly apply breaking `audit fix --force` changes.
8. Add CI jobs that execute the same non-mutating commands. Lint in CI must not use `--fix`.
9. Ensure generated coverage/build artifacts are ignored and do not enter the release commit.
10. Validate internal Markdown links for active plans and guides changed by Sessions 02–09.
11. Verify the complete API route inventory: no retired financial endpoint or
    controller is reachable, and no financial plaintext can be written through
    an undocumented route.
12. Verify local-storage lifecycle: per-account/workspace namespace, account
    switching, logout versus lock versus wipe, stale migration keys, URL query
    parameters and the explicit warning for plaintext JSON export.
13. Verify security configuration: production CSP headers, fail-closed
    persistence mode, PostgreSQL transport encryption, secret rotation
    procedure and redaction of authorization headers, cookies, passwords, CSV,
    plaintext financial data and ciphertexts from logs.
14. Attach the operational/privacy readiness evidence: provider inventory, DPA/
   transfer decisions, ROPA, DPIA screening, retention schedule, rights
   procedure, incident runbook, admin-access rules and DR/RPO/RTO evidence.
15. For every remaining P2 from the privacy/security audits, record fix,
    accepted risk or post-MVP deferral with owner, mitigation and target date;
    no P2 may remain undocumented.

## Non-goals

- No broad refactor for stylistic preference.
- No dependency major-version upgrade unless required to remove a release-blocking vulnerability.
- No lowering thresholds, converting failures to expected failures, or disabling rules to manufacture green status.

## Required gate

Use exact repository scripts where available; add missing non-mutating scripts before CI wiring.

```bash
npm ci
npm run build --workspaces
   JWT_SECRET=ci-test-secret-with-at-least-32-characters JWT_REFRESH_SECRET=ci-refresh-secret-with-at-least-32-characters npm run test --workspaces
npm run lint --workspace=client
npm run lint:strict --workspace=server
npm run e2e --workspace=client
npm audit --workspaces
git diff --check
git status --short
```

An audit finding may remain only with severity, affected path, exploitability analysis, mitigation, owner and explicit release disposition recorded in the handoff.

## Verification update — 2026-10-24

Commands completed after exact dependency pins and the dual-root passkey-envelope
fix: `npm ci`, `npm run build --workspaces`, client lint, strict server lint,
full client/server/domain unit suites, full client Playwright suite, and
`npm audit --workspaces`. PostgreSQL integration tests also passed in their
isolated Docker environment: 7 suites / 64 tests. Results and counts are recorded in
[Vault v2 full quality closure](../vault-v2-mvp/04-full-quality-closure.md).
The server unit command excludes PostgreSQL integration specs; they were run
separately using the repository script. The first E2E cold-start run had seven
timeouts among its initial admin tests. After raising the test timeout to 60
seconds, those admin suites passed 14/14 on a fresh Vite cache without retries;
the full suite passed 114/114. The later bank-detection notice update passed its
13 upload tests. The client suite now passes 463 files / 3,160 tests.

The security pass removed browser-console output that included CSV rows,
headers, mappings, category values and budget names. It also removed
placeholder recurring-expense data and nonfunctional mapping-profile controls.
Regression coverage checks that financial values do not appear in console
output and that placeholders are not presented as user data.

Session 12 remains **OPEN**. The route and persistence inspections, complete
security/privacy/operational evidence package, code-quality disposition ledger,
and independent review have not been completed. No deployment sign-off follows
from the passing commands above.

## Handoff

- Matrix of commands, exit codes, suite/test counts and durations.
- Remaining expected/skipped tests.
- Dependency-audit dispositions.
- Deferred code-quality findings with owners.
- CI workflow path and matching local command.
- API route inventory and operational/privacy readiness checklist.
