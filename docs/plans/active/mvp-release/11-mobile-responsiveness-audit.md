# Session 11: Mobile Responsiveness and PWA

## Stage 1 delivery requirement

The owner requires an installable PWA for the first private test environment
(2026-11-28). Use the existing React application on both platforms. Implement
the PWA before deploying the candidate and complete the physical-device checks
on that HTTPS environment before handing it over for testing, as specified in
[Release gates by stage](../release-gates-by-stage.md).

### PWA implementation

Stage 1 delivers installation from the browser, standalone launch, normal
online sign-in and vault unlock, and an offline screen with a retry action.
Offline vault unlock and receipt OCR are follow-up work.

#### 1. Select the baseline and build target

- Start PWA work from `develop` or a branch based on it. Check the status of the
  vault recovery and reauthentication work before selecting the release
  candidate. Run the Stage 1 gates on the combined revision selected for
  deployment, including its sign-in and restoration tests.
- Build with the existing [client build command](../../../../client/package.json)
  so the Vite production output and bundle budget check run together. Add an
  isolated Playwright entry point for PWA tests against built assets. Keep the
  current Vite dev-server suite available for application tests.

#### 2. Add installation metadata and icons

- Emit `/manifest.webmanifest` in the production build and link it from
  `client/index.html`. Set `id`, `start_url` and `scope` to `/` for the
  current root deployment. Use `NoAsterisk` for the name and short name,
  `display: standalone`, and theme/background colors from the app shell.
  Starting at `/` keeps the existing authentication and vault route guards
  in control of where the user lands.
- Derive 192 × 192 and 512 × 512 PNG icons from the current NoAsterisk mark.
  Include a maskable icon with the mark inside the safe zone and link a
  180 × 180 Apple touch icon from the HTML. Verify the icon in the actual
  launcher on both platforms. Start with the browser's built-in install UI.
  [Manifest specification](https://www.w3.org/TR/appmanifest/)

#### 3. Serve an offline screen with a scoped service worker

- Integrate a custom worker in `client/vite.config.ts` using
  `vite-plugin-pwa` with Workbox `injectManifest`. Check the selected release
  against the project's Vite version, pin dependencies and update the lockfile.
  Emit the worker at a stable root URL, register once from the production app
  entry point and leave registration disabled in Vite development and Storybook.
  [Vite PWA injectManifest guide](https://vite-pwa-org.netlify.app/guide/inject-manifest.html)
- Precache only an explicit set of build-owned static assets. Include a
  self-contained offline HTML page and its local assets. Keep the normal app
  document out of the precache. For same-origin app navigation, fetch the
  document from the network and serve the offline page when the fetch fails.
  The offline page offers a link to retry opening NoAsterisk and loads
  independently of React chunks, fonts, API requests and account state.
- Intercept only same-origin `GET` requests for eligible app navigation and
  allowlisted static files. Let all `/api` and `/api/*` requests, other origins
  and other methods bypass the worker. Cache Storage contains no authentication,
  profile, vault or sync responses. Handle static assets by their build
  revision and clean up only this app's obsolete precache entries.
  [Workbox precaching](https://developer.chrome.com/docs/workbox/modules/workbox-precaching)
- Handle a dropped connection after the HTML has loaded. In
  `useAuthBootstrap`, `RequireVault` and the vault unlock flow, surface a
  retryable connection error if a required request fails at the network layer.
  Keep the existing handling of a signed-out session, access denial and
  recovery errors. Verify retry after reconnecting without clearing local data.

#### 4. Handle updates and deploy the built app

- Keep the standard worker lifecycle. Let a new worker wait while the current
  app is open, with no forced reload during edits, import or vault recovery.
  Document that closing all open NoAsterisk windows and reopening online
  applies the pending update. Refresh the app document and worker via HTTP
  revalidation and serve content-hashed assets as immutable.
  [Service worker lifecycle](https://developer.chrome.com/docs/workbox/service-worker-lifecycle)
- On the HTTPS test host, verify that the manifest, worker and icons return
  their actual files and content types. Keep SPA history fallback for routes
  such as `/transactions` and keep API routing separate. Check the effective
  CSP allows the same-origin worker and supports the offline page. Publish the
  new static assets with the build before serving HTML that references them.
  Retain the previous hashed assets while existing tabs can still request them.
- Verify rollout from build A to build B and rehearse rollback to a known-good
  build. Confirm that reopening online loads the selected build and the user
  can unlock and find their synthetic transaction. Use the ordinary update
  lifecycle and leave encrypted IndexedDB data intact.

#### 5. Verify build and browser behavior before deploying the candidate

| Check | Expected result |
|---|---|
| Build and manifest | Client build and lint pass. The manifest has the expected scope and launch settings and all icons resolve with the declared sizes. |
| Navigation | The worker controls the built app after registration. Opening `/` and a protected deep link online reaches the existing route guards. A first visit starts online. |
| Offline after initial online launch | In a controlled browser context, disable the network and reopen a deep link. The offline screen and retry action work. Restore connectivity and reopen the same account. |
| Connection lost after page load | Exercise a network failure during session refresh, profile load or unlock. A retryable error appears and normal access resumes after reconnecting. |
| Cache boundary | Exercise sign-in, unlock and sync with synthetic fixtures. Inspect Cache Storage after those flows and verify that every entry is an allowlisted static asset. API requests reach the test server and retain their HTTP status. |
| Update and rollback | Switch between two builds on the same origin with an existing browser profile. An open form is not forcibly reloaded. Reopening applies the expected build and preserves saved local data. |

Run worker tests in Chromium with service workers enabled and an isolated
browser profile per test. Use a local HTTP fixture server for the API routes
needed by these tests so responses can be verified at the server. Exercise
the real installation flow on both phones during HTTPS acceptance.
[Playwright service worker testing](https://playwright.dev/docs/service-workers)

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
- Check the core flow in portrait, including the login and transaction forms
  with the software keyboard open. Verify that the primary actions are reachable.
- After a test build update, close all NoAsterisk windows, reopen from the
  installed icon and verify that the expected build is loaded and the same
  synthetic transaction is still available.

Record the build revision, OS and browser versions, and pass/fail for each device
in the private operations record. Both device checks must pass before handoff.
The broader per-view audit below follows its existing release-stage timing.

## Full mobile responsiveness audit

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
