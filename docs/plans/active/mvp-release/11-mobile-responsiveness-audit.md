# Session 11: Mobile Responsiveness and PWA

## Stage 1 delivery requirement

The owner requires an installable PWA for the first private test environment
(2026-11-28). Use the existing React application on both platforms. Implement
the PWA before deploying the candidate and complete the physical-device checks
on that HTTPS environment before handing it over for testing, as specified in
[Release gates by stage](../release-gates-by-stage.md).

### PWA implementation

1. Add and link a web app manifest with the NoAsterisk name, start URL, scope,
   standalone display mode, and installation icons, including an iOS home
   screen icon.
2. Add a service worker for versioned static app assets and a clear offline
   screen. Keep authentication, profile, vault and sync API responses out of
   the service worker cache. Verify that a deployed update is picked up and
   previously saved encrypted data remains available after reopening online.
3. Test the production build served over HTTPS. Cover the manifest, icon URLs,
   launch route and offline fallback in automated browser checks.

This release requires an online session and online vault unlock. Unlocking a
closed app entirely offline and adding receipt OCR are follow-up work.

### PWA acceptance on physical phones

Use the owner's iPhone with Safari and Android phone with Chrome. On each
device, use the selected test build and synthetic data:

- Install from the browser and launch from the home screen in standalone mode.
- Sign in, enroll or unlock the vault using the browser-supported flow, and
  reach the dashboard.
- Add a synthetic transaction, close the installed app, reopen it from the icon,
  and verify that the saved transaction is still present after unlocking.
- Open the installed app without connectivity and verify that it shows a clear
  offline state. Reconnect and verify that sign-in and vault unlock work again.

Record the build revision, OS and browser versions, and pass/fail for each device
in the private operations record. Both device checks must pass before handoff.
The broader per-view audit below follows its existing release-stage timing.

## Objective

Produce an evidence-backed report for every user-facing view and adapt the application for phone-sized screens before release quality validation and deployment.

**Prerequisites:** Sessions 01–10 complete, with legal copy status explicitly recorded

## Mandatory report

Record durable verification evidence in `docs/verification/mobile-responsiveness.md`,
with one entry for every route and significant responsive state. At minimum cover
`/login`, `/register`, `/privacy`, `/terms`, dashboard/widgets, transactions, CSV
import, local import history, budgets, analytics, admin/rules/invites/dictionaries
and user settings/vault flows.

Each entry must include viewport sizes, evidence source, issue, severity, recommendation, implementation status and a human-review flag. Separate findings verified from code, findings verified with Playwright screenshots/assertions, and scenarios Playwright could not verify.

Do not mark an interaction verified solely because a page renders. Record unavailable browser APIs, authentication/setup blockers, visual ambiguity and manual-only keyboard or screen-reader checks.

## Implementation scope

1. Add or correct responsive breakpoints, layout flow, overflow handling, touch targets, dialogs, tables, charts and typography for phone widths.
2. Preserve desktop behavior and design tokens.
3. Add deterministic Playwright coverage for each feasible route and critical mobile interaction.
4. Capture redacted screenshots or equivalent artifacts for representative success, empty, error and modal states.
5. Leave unresolved visual decisions in the report for human approval.

## Gates

- Every route and significant state has a report row.
- Every untestable scenario is explicitly marked for human review.
- No horizontal overflow or inaccessible control is present in tested phone viewports.
- Client build, tests, lint and Playwright mobile coverage pass.
- `git diff --check` passes and report links resolve.

## Handoff

- Per-view mobile audit report and evidence index.
- Human-review items and owner decisions required.
- Responsive files changed and breakpoint rationale.
- Exact viewport matrix and command results.
