# PWA runtime and deployment

The production client registers `/sw.js` on page load. Development and Storybook
do not register it. Installation uses the browser's install UI and the root-scoped
manifest. The first launch requires a network connection; offline vault unlock
is not supported.

The worker precaches only the offline document, favicon, manifest and launcher
icons, using Workbox revisions. It does not cache the application document,
JavaScript, account, authentication, vault or sync responses. Same-origin GET
navigations are fetched from the network; a failed fetch displays the standalone
offline document. Requests to `/api` and `/api/*`, other origins and non-GET
requests are not intercepted. The offline document has no dependency on React,
fonts or account state. In an already loaded app, transport failures during
session refresh, profile loading and vault unlock can be retried after reconnecting.
An HTTP rejection remains distinct from a transport failure.

Updates follow the browser's normal service-worker lifecycle; no forced activation
or reload interrupts an open app. Close all NoAsterisk windows and reopen online
to apply a waiting worker. Encrypted IndexedDB data is not deleted by an update.
The server must revalidate the HTML and worker, retain previous hashed assets for
open tabs, route API requests separately, and serve the SPA fallback for app routes.
The effective CSP must allow same-origin workers and the offline page's inline
style. Verify these properties on the actual HTTPS host before deployment.

Run `npm run e2e:pwa --workspace=client` to build and test the worker against an
isolated local fixture server. The suite exercises sign-in, initial enrollment,
local transaction persistence, synchronization and the cache allowlist. It also
switches between the build and a test variant with a revised offline asset and
worker, then rolls back with the same browser profile. This checks the worker
lifecycle without replacing a deployment rehearsal with two release builds.
Device installation and update/rollback on the HTTPS host remain release
acceptance checks in [Session 11](../plans/active/mvp-release/11-mobile-responsiveness-audit.md).
