# Release lifecycle: private test, invited beta and production

> For the authoritative technical prerequisites and timing of each stage, see
> [Release gates by stage](./release-gates-by-stage.md). This plan remains the
> source for audience, legal-copy and access requirements.

## Owner decision (2026-10-24)

The first deployment is a **private, owner-only beta test**, expected to run
for roughly one or two weeks. It is not an invitation to the public and no other
person will have an account during this stage. The owner does not require a
published privacy policy for this owner-only test. This is an operational release
scope decision, not a legal conclusion or a statement that the application is
production-ready.

After the owner-only period, access may be extended to invited beta testers only
after the beta gate below is met. Before that gate, prepare and publish concise
beta terms/instructions that require synthetic or otherwise non-identifying test
data and explicitly prohibit real personal, banking and financial data. The copy
must also explain the beta status, known limitations, data handling, how to report
issues, and how to stop using the service/delete the account and local data. It
must accurately describe the actual deployed data flow and must not promise that
masking or encryption makes submitted data anonymous or risk-free.

Before any general/production release, prepare and publish a complete privacy
policy and production terms based on the actual deployed providers, data inventory,
retention, backups, deletion behavior, user rights and incident contact. Resolve
the controller/contact/jurisdiction/provider placeholders and obtain appropriate
legal review. A private beta or invited beta does not satisfy this production gate.

## Private operations record

Provider and service identifiers, VPS parameters, hostnames/IPs, DNS records,
administrative access, operating-system state, network/security configuration,
backup settings and secret-management procedures are maintained outside this
public repository in a private operations record. Do not add those details to
development plans, source files, issues or commit messages. Keep this plan limited
to release scope and application-level gates.

## Release stages and gates

### Stage 1 — private owner-only beta

- Deploy with access restricted to the owner; do not enable public
  registration or send invitations.
- Use PostgreSQL persistence, production-grade secrets, HTTPS, restricted network
  exposure, backups and a tested rollback/restore path.
- Confirm the release commit, migrations, health checks, login, core budgeting
  flows and encrypted snapshot sync. Record the deployed commit and operational
  evidence.
- Keep the existing ALPHA legal placeholders unpublished as final legal copy.
  No claim is made here that the deployment is legally exempt from notices or
  other obligations.
- Reassess after approximately one or two weeks before expanding access.

### Stage 2 — invited beta

Do not invite or create accounts for external testers until all of these are true:

- concise beta terms/instructions are published and linked from the invite or
  registration flow;
- testers affirm that they will use synthetic/non-identifying data and will not
  enter real personal, bank or financial data;
- the deployed data inventory, hosting processors, logs, retention and deletion
  instructions are accurate and disclosed;
- registration is invite-only, the operator can revoke access, and support / issue
  reporting and account/data deletion paths are defined;
- the [privacy mailbox retention runbook](../../runbooks/privacy-mailbox-retention.md)
  has been verified on the deployed mail service, with evidence for scheduled
  deletion, case-specific exceptions and retained copies;
- the owner has reviewed the copy and any needed legal review has been obtained.

The beta terms are an interim, narrow document; they do not replace a production
privacy policy or establish legal compliance by themselves.

### Stage 3 — general/production release

Keep the service closed to general users until the full privacy policy and terms
are prepared and reviewed, all non-production placeholders are resolved, data
governance and provider arrangements are documented, and the release quality,
security, deployment, backup/restore and incident-response gates are satisfied.
The MVP closure plan and its security sign-off remain applicable; calling a
deployment “beta” does not waive technical release gates.

## Relationship to existing plans

- [Session 09](./mvp-release/09-privacy-terms-consent.md) remains the source for
  legal surfaces and consent implementation. Its external-access gate applies to
  invited beta, with the scoped beta copy described here; production finalization
  remains a separate gate.
- [Session 10](./mvp-release/10-legal-copy-validation.md) is the production legal
  publication gate, not a prerequisite for the owner-only deployment.
- [Session 13](./mvp-release/13-deployment.md) points to the private operations
  record for deployment details and must follow the owner-only beta scope.
- [Privacy/data inventory](../../privacy-data-inventory.md) remains an engineering
  inventory, not a privacy policy or legal approval.

## Revisit checklist

Before inviting anyone else, return to this plan and confirm the invited-beta
gate. Before general production availability, return again and close the full
privacy/terms and governance gate. If the audience, data collected, hosting,
retention, analytics or other processing changes, reassess earlier.
