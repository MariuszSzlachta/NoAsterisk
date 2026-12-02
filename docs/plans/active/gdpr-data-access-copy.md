# Dev plan: GDPR right-of-access response and data copy

**Status:** Active — design and implementation pending
**Scope:** Operator-assisted workflow for invited beta
**Release dependency:** [Stage 2 — invited beta](./release-gates-by-stage.md#stage-2--invited-beta)
**Baseline reviewed:** `develop` at `f60bf461`

## Outcome

Handle a request under GDPR Article 15 from receipt through verified delivery.
Give the requester an intelligible copy of the personal data in scope and a
plain-language explanation of the processing. Use a single case to track
completeness across the backend, logs, correspondence and retained copies.
The operator-assisted workflow must work for people without a current account.

## Phase 1 — Model the case and its lifecycle

Use a `DataAccessRequest` aggregate in a privacy application boundary.
The aggregate owns the request lifecycle and decisions. A separate read-side
collector assembles a subject-scoped view from existing repositories.
Keep personal data payloads, message bodies, copied logs and exported files
outside the aggregate. Existing feature modules retain ownership of their data.

- Record an opaque case ID, receipt time and channel, minimum subject and
  requester references, requested scope, verification outcome, deadline, source
  checks, review/approval decision and proof of delivery. Preserve the receipt
  date independently of when the operator opens the case.
- Use explicit transitions from received through verification, collection,
  review, approved and delivered/closed. Support partial disclosure, a reasoned
  refusal, and a documented extension. Record minimal reasons and restricted
  evidence references. Record source outcomes as found, checked with no match,
  not applicable, or unresolved. An unresolved source requires an explicit
  reviewed disposition before delivery and must never be shown as checked empty.
- Apply role-based operator access and optimistic concurrency or an equivalent
  transactional guard for overlapping changes. Bind approval to the reviewed
  package revision. Changes to data or scope after approval require re-review.
  Make repeated collection and delivery commands safe and auditable.
- Track the Article 12 deadline of one calendar month from receipt, with
  notification within that month if a justified extension of up to two further
  months is needed. Ask for additional identity information only where there
  are reasonable doubts, using the least intrusive available method. A stored
  email address alone is not proof of mailbox ownership or identity.
- Define application commands for case intake, verification, source assessment,
  approval, delivery and closure. Define a query for assembling the copy by
  verified subject and scope. Start with a restricted operator workflow and
  read-only access to data sources. Public self-service access is outside this
  beta implementation.

## Phase 2 — Collect and review backend data

Start with read-only projections keyed by the verified subject, linked account
IDs and relevant identifiers. Record which sources were checked and the time
range actually searched. Use the date of receipt as the reference for scope.
Preserve data needed for an open case where routine expiry would otherwise make
a required response impossible. Avoid collecting unrelated users' rows.

| Source | Inspect and consider for the response |
| --- | --- |
| Account, workspace and permissions | Account ID, email, optional display name, registration date, role and status, preferences, associated workspace and personal grants. Inventory password hashes and session/token-version fields for security review. A workspace ID alone does not establish entitlement to every record in that workspace. |
| Registration and invitations | Document versions and recorded timestamp, invitation status and relevant timestamps. Recheck fields after the beta registration changes. Review operator and tester data separately and protect reusable invitation values. |
| Passkey and trusted devices | Credential and device identifiers, public verification keys where relevant, authentication capabilities, usage, status and revocation timestamps. Review retained WebAuthn, enrolment, recovery and key-rotation operations, including expired records that remain stored. |
| Vault and synchronization | Subject-linked vault and snapshot identifiers, revisions, dates, status and signed metadata, including recovery or rotation history. Identify what the server stores as ciphertext and which user-side export is available. Review active and legacy schema paths against applied migrations. |

Map held fields to readable names and actual values. Include extracts from
documents or records where context is essential to understand those values.
Document a field-level decision for credential material, password verifiers,
tokens, cryptographic shares and information about others. Avoid exposing
reusable secrets or another person's data through raw exports. Record any
limitation and its rationale, assess safe alternatives and disclose the
remaining data. Review this mapping with privacy and security owners.

For end-to-end encrypted budget content, assess how to provide meaningful access
using the existing authorized device and local export, or a secure copy of the
applicable encrypted data with explanation where appropriate. Preserve the
vault's trust boundary and never request a password, recovery key or decrypted
budget over email. Document the actual available route and any limitations.
The profile API and budget export contribute to the response and cover different
data.

## Phase 3 — Check logs, mail and copies before beta

For each source record its owner, where it is held, search keys, retention,
a safe retrieval path and a dated synthetic-test result. Keep deployment details
and case evidence in the private operations record.

| Source | Verification before invited beta |
| --- | --- |
| Application, proxy, hosting and security logs | Inventory enabled sources, including any support/error reporting and delivery logs. Check whether account/device IDs, email, IP, request IDs, timestamps or relevant events are retained and can be reliably linked to the requester. Search only verified identifiers and a relevant time window. Review entries for the subject's data, including dates and purposes of access where applicable, plus third-party data and secrets. Confirm actual retention and any gaps in coverage. |
| Privacy and support correspondence | Search the applicable mailbox folders, threads, sent replies and relevant attachments using verified addresses and case IDs. Check active forwarding and mailbox retention, including Trash and recoverable items. Review other correspondents' data and include the requester's data with adequate context. Include earlier case records where still held. |
| Active archives, infrastructure backups and mailbox recovery copies | Identify the types of copies, their purpose, coverage, expiry and ability to retrieve an individual record. Compare active data with any older or different data still held after deletion, replacement or account closure. For differing backup data, explain the situation and provide access where technically feasible. Record evidence and the reason for any limitation. Test selective retrieval using an isolated, access-controlled restore with synthetic data. Keep production and unrelated users' data outside the response. |
| Existing or deleted accounts | Check retained correspondence, case records and any applicable logs or backup-only data even when the account lookup returns no row. Record the sources checked and the actual result. |

A provider or unavailable source must have a documented escalation path. Obtain
provider evidence of the deployed retention and recovery behavior where needed.
Distinguish a source with no matching data from one that cannot currently be
searched. The agreed mailbox retention and 12-month minimal case record are
separate from any temporary files generated for delivery.

## Phase 4 — Generate, approve and deliver the package

- Generate a versioned package with a readable response and a commonly used
  electronic file format. Use a report with actual values and context, with JSON
  or structured attachments where useful. State the scope, reference date and
  explain any omissions or limits in language the requester can understand.
- Include confirmation whether data are processed, purposes, categories,
  recipients or categories as applicable (actual recipients where required),
  storage periods or criteria, available rights and complaint route, available
  source information if data were not collected from the individual, applicable
  automated decision-making information, and safeguards for relevant transfers.
  Keep internal audit references and operator notes inside the case file.
- Approve the exact package revision before delivery. Use authenticated delivery
  or an equivalently protected channel for requesters without an account. Test
  recipient binding, expiry and revocation. Keep generated packages and working
  copies in restricted temporary storage, with explicit expiry and cleanup.
  Record delivery evidence and disposition without retaining the entire package
  as part of the routine case record. The first copy is free. If refusing or
  limiting a request, provide the applicable reasons and complaint/remedy route.

## Invited-beta acceptance evidence

- Seed two distinct synthetic accounts with preferences, permissions, an invite,
  passkeys, devices, a vault revision, relevant security events and simulated
  correspondence. Verify the approved package contains the exact requested
  subject's values with no other account's data or usable secrets.
- Exercise a broad request, a scoped request, a deleted or no-account requester,
  an unresolved source, and a backup-only record. Test calendar-month boundaries,
  an extension, concurrent edits, retries, expired delivery access and package
  cleanup. Test the authorized-device budget export alongside the backend copy.
- Capture the deployed revision, source inventory, retention and restore checks,
  a redacted example package, and operator sign-off. Confirm the beta privacy
  notice describes the actual workflow before inviting testers.

## References

- [GDPR, Articles 12, 15 and 32](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- [EDPB Guidelines 01/2022 on the right of access](https://www.edpb.europa.eu/system/files/documents/2023-04/edpb_guidelines_202201_data_subject_rights_access_v2_en.pdf), especially sections 2.3.3 and 4.2.2 (including paragraph 110 on backup data)
- [CJEU C-487/21, intelligible and faithful copy](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A62021CJ0487)
- [CJEU C-579/21, access operations and their dates and purposes](https://curia.europa.eu/juris/liste.jsf?num=C-579/21)
- [CJEU C-154/21, identification of actual recipients](https://curia.europa.eu/juris/liste.jsf?num=C-154/21)
