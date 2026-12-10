# Dev plan: Versioned terms, privacy notices and change notifications

**Status:** Active — implementation pending

**Scope:** NoAsterisk invited beta. Validate paid-service terms and changes
affecting consumers separately before general release.

**Baseline:** Local `develop` at `bc19ccb1`, reviewed on 2026-12-10. The owner
merges the tested release into `main` for staging. Verify the deployed revision
before inviting testers.

## Outcome

A visitor can read and save the applicable terms and privacy notice before
registration and open the same documents later. The operator can establish
which text and language an account accepted as terms and which notice was
presented for that registration. Changes are communicated by service email.
Where new terms require a decision, the account holder can accept or decline
them and review the applicable service-end options.

The privacy notice describes data processing. Its publication, acknowledgement,
delivery or unread status does not constitute consent or a decision to end
service. Account deletion is a separate confirmed action. These rules also
apply to API clients and scheduled jobs.

## Baseline and module boundaries

- The client has `/terms`, `/privacy` and a shared
  [legal document view](../../../client/src/pages/LegalDocumentPage/LegalDocumentPage.tsx)
  with a fixed section count and translated placeholder bodies. Use edition
  content for documents and keep translations for interface labels.
- The [signup schema](../../../server/src/auth/presentation/auth.dto/register-schema/register-schema.ts)
  and [handler](../../../server/src/auth/application/commands/register.handler/register.handler.ts)
  use hard-coded version IDs and a shared timestamp. The handler claims the
  invitation before creating the account. Preserve manual invite-only access
  and coordinate the new write transaction with the invitation flow.
- A legal-document module owns the catalogue, legal events and change notices.
  Auth owns signup, login and sessions. User Settings owns confirmed deletion.
  The [GDPR access workflow](./gdpr-data-access-copy.md) reads relevant new
  personal records through a scoped projection. It still handles people
  without an active account. Follow the repository's layer-specific workflows.

## Slice 1 — Immutable catalogue and public display

1. Store approved editions in Git in `docs/legal/publications/` as a manifest and
   per-edition locale files. Use structured JSON for headings, paragraphs and
   links. Validate and bundle the catalogue with the server artefact. Use the
   catalogue as the single source for the public view, signup validation and
   notification links. PostgreSQL stores account decisions and delivery records.
2. Manifest keys are `kind` (`terms` or `privacy`) and `version` (for example
   `terms-beta-1`). Each edition declares `publishedAt`, `effectiveAt` and an
   entry for each supported locale (`pl`, `en`) with its path and SHA-256 digest.
   Hash the exact UTF-8 bytes and enforce LF. Validate unique IDs, both localized
   bodies, matching digests and `publishedAt <= effectiveAt`. Prevent equal
   effective instants for editions of the same kind. Once published, an
   edition's body, dates and digest are immutable. CI compares the publication
   catalogue with the base release ref and rejects edits and deletions.
3. At one server UTC instant, resolve the latest published edition per kind
   with `effectiveAt <= now`. A published future edition is readable and marked
   upcoming. A missing or invalid required edition blocks new signup with an
   actionable availability error. It leaves login, export and rights requests
   accessible. Resolve an unsupported locale for current views to `pl`, returning
   the actual locale. Never substitute language on exact-edition URLs.
4. Public read API:

   | Method and path | Contract |
   | --- | --- |
   | `GET /api/legal/documents?locale=pl` | Current terms and notice descriptors selected at the same instant, including actual locale, version, digest and dates. |
   | `GET /api/legal/documents/:kind/history?locale=pl` | Published editions newest first, marked current, archived or upcoming. |
   | `GET /api/legal/documents/:kind/:version/:locale` | Exact published edition and body; unknown keys return 404. |

   Keep current responses fresh across an effective-date transition. Exact
   version-and-locale responses may be cached. Render text and validated links
   rather than arbitrary HTML from document files.
5. Keep `/terms` and `/privacy` as canonical current views. Add archives and exact
   links such as `/terms/terms-beta-1/pl`. Display version and effective date.
   Provide a save or print action that preserves the text. Link both documents
   from registration, login and authenticated settings. Show the privacy
   notice link before entry of personal data and keep both links visible before
   submission. Test direct navigation and refresh on the staging host.
6. Only approved beta copy belongs in the published catalogue. Keep Google Docs
   Alpha, internal comments and operational evidence outside it. Use clearly
   marked synthetic editions for development tests. Deployment and rollback
   must preserve the catalogue of all previously published editions and the
   currently applicable edition. Block rollback to an artefact that lacks them.

## Slice 2 — Record acceptance and notice presentation at signup

- The form fetches the two current descriptors and links their exact editions.
  Keep one unchecked `Accept the terms` checkbox. Present the privacy notice
  as information and remove its acceptance checkbox.
- Extend `POST /api/auth/register` to require `termsAccepted: true`,
  `termsVersion`, `termsLocale`, `privacyPolicyVersion` and `privacyPolicyLocale`.
  Preserve the existing registration fields. On the server, validate the
  exact pair against the current catalogue. Return 400 for invalid input and
  `409 LEGAL_DOCUMENTS_CHANGED` with current public descriptors for a stale
  pair. Perform the version check before claiming an invitation. Refresh the
  links and keep in-memory form entries on 409. Clear the terms checkbox only
  if its edition or locale changed. Keep passwords and invitation values out of
  browser persistence.
- Save two append-only events in the transaction that creates the account,
  workspace and initial permissions and consumes the invitation. Use a single
  authoritative server time and issue the session after commit.

  | Event | Minimum data |
  | --- | --- |
  | `TermsAccepted` | Subject account ID, kind, version, locale, digest, server time and source `Registration` or `AccountReview`. |
  | `PrivacyNoticePresented` | Subject account ID, kind, version, locale, digest, server time and source `Registration`. The time records the registration context and supplies no proof of reading. |

- Keep the first recorded action timestamp on identical retries. Append
  a new event for acceptance of another edition. Preserve original
  `consent_at` and legacy version fields as historical observations without
  inferring an exact text, language or consent. Backfill a precise reference
  only where a released artefact and locale establish it. Existing accounts
  retain access during migration.
- Add forward migrations and ownership-scoped reads. Update the Article 15
  projection and account deletion handling for these records. Confirm
  retention and deletion for events, delivery metadata and justified
  exceptions before beta. Keep those policies independent of the public
  catalogue and the separate Article 15 case-retention period.

## Slice 3 — Explain changes by service email

1. Create a restricted operator command with preview and explicit execution.
   The preview identifies the affected edition, audience, locale, summary,
   effective date and estimated count. The operator confirms the send schedule.
   A merge, deployment, rollback or process start does not authorize a campaign.
2. Use a `LegalChangeNotice` aggregate for campaign scope and state, plus a
   durable PostgreSQL outbox for deliveries. Freeze the audience cutoff and
   enumerate eligible accounts existing at that cutoff in batches. Enforce
   uniqueness per campaign and eligible account. For later registrations,
   show the current or upcoming notice where it applies. Skip deleted or
   ineligible accounts before provider handoff.
3. Send a dedicated service email for a published privacy notice change with a
   clear summary, effective date, exact localised link and ways to exercise
   rights. For relevant terms changes include the review or termination path.
   Give advance notice of material changes and inform affected users of a new
   processing purpose before it starts. Set lead time according to the change
   and applicable rules. When a durable medium is required, provide the text or
   an immutable attachment the recipient can retain. Use service-only content.
4. Send through a transactional-mail adapter behind a delivery port. Persist the
   queued delivery before provider handoff. Claim jobs durably with expiry and
   use a stable provider idempotency key where supported. Reconcile an unknown
   outcome after a timeout before retrying. Use bounded backoff on transient
   failures and surface permanent errors or bounces. Track queued, accepted by
   provider, failed, bounced and skipped states. Provider acceptance proves
   neither reading nor agreement. Keep email addresses, bodies, provider
   credentials and engagement tracking out of application logs and telemetry.
   Use minimal account-specific content because legacy addresses may be unverified.
5. Show a signed-in notice with the exact link. A privacy update may be
   dismissed while retaining service access. Before a relevant change takes
   effect, review failed deliveries and use an approved fallback where required.
   Verify the sender, provider, retry behaviour and delivery record retention
   before any real send. Use a fake transport in automated tests.

## Slice 4 — Review new terms, decline and end service

- Only an explicitly approved terms change can require reacceptance. Record the
  target edition, affected cohort, applicable notice and effective dates, and
  approved effect on service. Default to existing access if a change requires
  no account action or there is no approved enforcement rule. Silence, an
  unopened or bounced email and privacy-notice changes never create an
  acceptance event, terminate an agreement or delete an account.
- Add `GET /api/me/legal/status` for the authenticated account and
  `POST /api/me/legal/terms-decision` with target version, locale and explicit
  `accept` or `decline` decision. Derive the account ID from the session. Reject
  a stale version with 409 and return the stored result for identical retries.
  Persist an acceptance or decline transactionally. If changing a decision
  is permitted, append an event and preserve the original.
- Show `Accept new terms` and `Decline and review service-end options`.
  A visit to an email link only opens review. Decline records the decision and
  shows the applicable termination route, timing, budget export and access
  consequences. Preserve access to privacy, export and account closure while
  service-end options are available. For beta, retain operator review for any
  termination due to declined terms. Reuse the separately confirmed deletion
  flow when appropriate and preserve its device-local and vault behaviour.
- Production billing, refunds and automated termination timers are outside this
  slice. Resolve the conditions for paid consumer access before enabling
  contractual consequences that depend on those conditions.

## Verification and release evidence

| Layer | Acceptance examples |
| --- | --- |
| Catalogue and UI | Bilingual fixtures; immutable versions; exact historical links; edition change at the UTC boundary; safe rendering; mobile and keyboard navigation before and after signup; direct-link refresh on staging. |
| Signup and PostgreSQL | Missing affirmative terms flag fails; notice needs no checkbox; exact version, locale and digest survive publication of version 2; stale version and failed writes leave the invitation unused and no partial account; identical retries preserve the timestamp; historical nulls stay unresolved. |
| Campaign and worker | Dry run sends nothing; localized exact links and dates; provider failure, bounce, uncertain result, bounded retry, concurrent worker, restart and deleted-account skip; real recipient selection disabled in tests. |
| User decisions | Accept and decline have distinct evidence; stale versions require review again; users cannot change another account's decision; silence and privacy-only changes preserve account access; export remains reachable; deletion requires a separate confirmation. |
| Beta handoff | Approved beta texts deployed and compared with Git editions; actual sender tested on synthetic accounts; retention and deletion verified; archive and Article 15 projection rechecked; test evidence names the exact staging SHA. |

Implement slices 1–2 and review the public views and database mapping before
adding transport and decisions. Run frontend and backend quality gates, browser
tests, HTTP E2E and real isolated PostgreSQL integration on the final change.
Keep provider credentials and operational evidence in the private operations
record. This plan does not authorize a live campaign or deployment.

## References

- [Publication and invited-beta requirements](./release-lifecycle-beta.md)
- [Session 09: privacy and terms](./mvp-release/09-privacy-terms-consent.md)
- [GDPR, Articles 7, 12, 13, 17 and 21](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- [Transparency guidelines, paragraphs 28–31](https://www.edpb.europa.eu/system/files/2023-09/wp260rev01_en.pdf#page=17)
- [Polish Act on Electronic Services, Article 8](https://eli.gov.pl/api/acts/DU/2002/1204/text/U/D20021204Lj.pdf#page=9)
- [Polish Consumer Rights Act, Articles 43p–43q](https://eli.gov.pl/api/acts/DU/2026/1244/text/U/D20261244Lj.pdf#page=44)
