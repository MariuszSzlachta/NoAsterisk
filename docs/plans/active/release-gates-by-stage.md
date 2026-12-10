# Release decision: owner-only test, invited beta and production

**Decision date:** 2026-10-26

**PWA requirement added:** 2026-11-28

**Status:** Current owner decision; controls release sequencing where older plans conflict.

## Purpose and authority

This document reconciles the existing release, privacy and Vault v2 plans into
three distinct gates. It supersedes older statements that require the complete
external-beta/production sign-off before an owner-only test deployment. It does
not supersede cryptographic or data-integrity invariants in ADRs, waive known
critical security fixes, or grant deployment authorization for a particular
server or destructive database operation.

If an older plan conflicts with the stage timing below, follow this document.
The older plans continue to define implementation details and evidence that are
still required at the stage stated here.

GitHub publication is separate from deployment. No push to `origin` is part of
this decision. “External testing” below means requests from a client outside the
developer workstation to the owner-authorized deployment target.

## Stage 1 — private owner-only test deployment

This stage is a limited test, not an invited beta or production release. Only the
owner may have an account; public registration, invitations and tester admin
access stay disabled. The initial test dataset must be synthetic. Do not import
real personal, bank or financial data until the persistence, recovery and restore
checks below have been completed successfully.

### Required before exposing the service

- Include the implemented [PWA scope from Session 11](./mvp-release/11-mobile-responsiveness-audit.md#stage-1-delivery-requirement)
  in the selected application revision and pass its production-build checks.
- Re-run the repository build, lint, unit, integration, E2E and dependency-audit
  gates on the exact application revision selected for deployment. The 2026-10-24
  results are a baseline, not evidence for a later revision.
- Use the supported PostgreSQL deployment mode and verify startup fails closed
  for unsupported persistence modes. Keep the database inaccessible from the
  public internet.
- Verify production secrets, TLS/HTTPS, security headers/CSP, restricted service
  exposure, authentication, disabled registration/invitations, authorization,
  and redaction of secrets and financial data in logs. Record infrastructure
  details only in the private operations record.
- Confirm the deployment has no known unresolved critical/high or P0/P1 finding.
  This is a check of known findings, not a claim that an independent review or
  pentest has already found none.
- Use a clean test account/profile and a new or otherwise safely isolated test
  database. Do not perform the destructive v1 reset against existing user data
  without a separately reviewed runbook, backup and explicit operator approval.
- Before using real financial data, complete the supported browser/persistence
  inspection and a clean-profile recovery/restore journey with synthetic records;
  prove that a failed recovery does not create an empty vault or overwrite local
  data.
- Verify a backup can be restored and that rollback is available before creating
  data that must be preserved.

### Checks after deployment

From an external client, verify DNS resolution, HTTPS and certificate behavior,
application loading, login, disabled public registration, access control, health
behavior, API responses, security headers, and that CSV financial rows are not
sent to the server or written to logs. Exercise core flows using synthetic data.
Record results in the private operations record without hostnames, addresses,
configuration or sensitive payloads in the public repository.

Before handing over the private test environment, complete the
[PWA acceptance checks on both physical phones](./mvp-release/11-mobile-responsiveness-audit.md#pwa-acceptance-on-physical-phones)
using the deployed HTTPS build. Record both results in the private operations
record.

An authorized, bounded external scan and the full Session 14 penetration test may
run against this owner-only target after deployment. Define the exact target,
scope, rate limits and test window first. Keep registration closed and use only
synthetic data while testing. Fix any critical/high or P0/P1 result before
expanding access. OWASP's testing framework supports a context-specific mix of
testing across development, staging and production; it does not make a test
result a substitute for safe deployment configuration.

### Do not infer from Stage 1

Passing this stage does not approve invited testers, establish legal compliance,
certify security, or authorize general production use. A public URL with one
owner account is still an internet-exposed service and must meet the controls
above.

## Stage 2 — invited beta

Before creating or inviting any external tester:

- Publish concise beta terms/instructions requiring synthetic or
  non-identifying data and prohibiting real personal, banking and financial data.
- Accurately explain the deployed data flow, providers, logs, retention, deletion,
  beta limitations, issue reporting and access revocation.
- Keep registration invite-only; ensure support and account/local-data deletion
  paths are usable.
- Verify [versioned terms, privacy notices and change notifications](./legal-document-publication.md)
  on the invited-beta build, including exact-edition display, recorded terms
  acceptance and delivery on synthetic accounts.
- Verify the [GDPR right-of-access workflow](./gdpr-data-access-copy.md),
  including a synthetic data copy and checks of logs, mail and retained copies.
- Complete the independent security/code review, browser/WebAuthn/PRF matrix for
  the supported device set, clean-profile recovery and restore evidence, and the
  scoped external pentest. Resolve all critical/high and P0/P1 findings; document
  owner, mitigation and disposition for accepted lower-severity findings.
- Replace or hide mock admin dictionary data before giving any tester an admin
  role. Testers must not receive Superuser access during the beta.
- Confirm the data inventory and operational incident, backup/restore and
  rollback procedures reflect the actual deployment.

The pentest is therefore allowed after the first owner-only deployment, but its
release decision is required before invited beta access. A “beta” label does not
waive these gates.

## Stage 3 — general/production release

Before general access, complete production privacy policy and terms with
appropriate legal review; resolve controller/contact/jurisdiction/provider
placeholders; complete data-governance and processor/transfer decisions; close
the full quality, security, accessibility, browser, operational and incident
readiness requirements; and record explicit GO approval for the exact revision
and environment. The security evidence must include the required cutover
rehearsals and raw persistence inspections from the Vault v2 plans.

## Decisions superseded or narrowed

| Older statement | Current disposition |
|---|---|
| Session 09B blocks every deployment until all security/browser gates close | Superseded for Stage 1 only. Vault invariants remain mandatory; use synthetic data until recovery, persistence and restore evidence is verified. Independent review and broader device evidence are required before Stage 2. |
| Session 12 must be fully closed before any deployment | Narrowed. Re-run its automated quality gates and complete the deployment-critical API/auth/config/logging checks before Stage 1. Remaining source-wide, persistence and operational evidence is staged as above; the plan remains open until all applicable checks close. |
| Session 14 pentest/sign-off must precede the first deployment | Superseded. Session 14 may run on the owner-only deployment. Its security decision is a gate before invited beta and production. |
| Session 10 final privacy policy and production terms block the owner-only test | Superseded for Stage 1 and Stage 2. The narrow beta notice/terms are required before Stage 2; complete policy and production terms remain required before Stage 3. |
| A private beta label waives technical release/security requirements | Rejected. Stage-specific scope changes sequencing, not the security properties required for the data and audience at each stage. |

## Related plans

- [Release lifecycle](./release-lifecycle-beta.md) — audience, legal and access
  stages.
- [MVP release closure](./mvp-closure-plan.md) — implementation sessions and
  their historical technical scope.
- [Session 12: quality gate](./mvp-release/12-release-quality-gate.md).
- [Session 13: deployment](./mvp-release/13-deployment.md).
- [Session 14: penetration test and sign-off](./mvp-release/14-pentest-release-signoff.md).
- [Vault v2 security closure](./vault-v2-security-closure.md) and
  [Vault v2 evidence plans](./vault-v2-mvp/README.md).
