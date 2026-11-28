# Session 13: Private Deployment Operations

> **Current gate (2026-10-26):** Apply the stage-specific acceptance criteria in
> [Release gates by stage](../release-gates-by-stage.md). Stage 1 is an
> owner-only test using synthetic data; it is not invited-beta or production
> sign-off. Provider-specific steps and results remain in the private operations
> record.

## Purpose

Prepare and execute the owner-only beta deployment after the application release
candidate is ready. Provider-specific infrastructure and all operational
configuration are documented and managed outside this public repository.

## Private operations boundary

Do not commit provider or service identifiers, VPS parameters, hostnames or IP
addresses, DNS records, access details, operating-system configuration, network
or security implementation, backup configuration, or secret-management
procedures. Keep them in the owner's private operations record. Never put secret
values in that record unless its storage is appropriately protected.

## Public repository scope

- Keep application source and generic release criteria in this repository.
- Record only the released application commit and non-sensitive application-level
  outcome in public project documentation.
- Do not record infrastructure commands, exact deployment settings, or
  environment-specific security details here.

## Release gate

- The selected application commit meets the applicable repository release gates.
- The candidate includes the [Session 11 PWA](./11-mobile-responsiveness-audit.md#stage-1-delivery-requirement).
  Before handing over the test environment, record passing PWA checks on the
  owner's iPhone and Android phone against the deployed HTTPS build.
- The private beta is restricted to the owner and public registration remains
  disabled.
- Application smoke checks, recovery evidence and rollback readiness are recorded
  in the private operations record without exposing environment details.
- The separate invited-beta and production gates in the
  [release lifecycle plan](../release-lifecycle-beta.md) remain open until their
  requirements are met.
