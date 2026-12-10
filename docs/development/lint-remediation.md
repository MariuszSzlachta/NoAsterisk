# Lint remediation: syntax, module resolution, shared domain and formatting

Recorded on 2026-12-02. This batch preserves the existing product/data boundary and leaves the remaining repository-wide debt visible. The working tree includes the original lint-tool installation plus these repairs; no broad baseline or suppression list was added.

## Repairs

- Added control-flow braces in 258 files. The brace-only phase compared normalized TypeScript ASTs before/after and rejected changes beyond block wrapping.
- Replaced 566 relative module references with configured aliases, including test mocks. TypeScript resolved each replacement to the same original module. Added `@server/*` for composition-root units and updated both Jest resolvers. Production and development loading were verified against compiled domain exports.
- Replaced seven wildcard re-exports with the existing explicit public value/type exports. Preserved public names and skipped default exports as required by module semantics.
- Split the shared domain into dedicated units and explicit compatibility barrels. Kept existing public imports reachable, separated matcher implementations/registry and budget-period operations, extracted the private currency assertion, removed assertions, and moved fixtures into typed builder units. Added real behavioral coverage for omitted branches and previously untested units.
- Added typed ESLint and spec type checking to the shared domain. Its per-file coverage thresholds now enforce 100% statements, branches, functions and lines; barrels, contextual types and specs are not counted as production behavior.
- Added a repeatable formatting pipeline: braces and padding fixes first, Prettier second. The first run checked 4352 source files and updated 896. Pure presentation/type declarations do not acquire fake tests solely to satisfy the discovery script.
- Registered the padding rule in both ESLint and Oxlint, reusing ESLint's existing implementation where Oxlint 1.71.0 lacks a native port. Added formatter regression tests for early returns, comments, `else if`, end-of-scope behavior and repeatable output.
- Added compiler-policy and actual-ESLint-configuration guards. Closed opt-outs through inherited compiler flags, ignored sources, warning-only safety rules, inline suppressions, missing native plugins, missing Oxlint inheritance and weakening overrides. Added full frontend test/story type checking instead of relying on the narrower build config.
- Fixed PostgreSQL test bootstrap after alias migration: Jest globalSetup runs outside moduleNameMapper, so its Node process now preloads tsconfig-paths. The isolated suite then found a raw user fixture with invalid default preferences; the fixture now supplies canonical domain defaults without changing production validation.

## Results

Engine findings are separate diagnostics, not counts of distinct defects. Oxlint and ESLint can report the same source issue.

| Oxlint scope | Before repairs | After repairs |
| ------------ | -------------: | ------------: |
| client       |           2971 |          1980 |
| server       |           1712 |          1259 |
| domain       |             46 |             0 |

| ESLint scope  |         Before repairs | After repairs |
| ------------- | ---------------------: | ------------: |
| Client        |                   1626 |          1102 |
| Server        |                    426 |            97 |
| Shared domain | Not previously enabled |             0 |

| Verification                        | Result                                                                                                                                                                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full build                          | PASS: shared domain, Vite/PWA client and Nest/tsc-alias server.                                                                                                                                                                  |
| Formatter check                     | PASS: all 4352 application/domain source files already match the pipeline.                                                                                                                                                       |
| Quality-tool tests                  | PASS: 24 tests, including all 15 custom Oxlint rules and configuration/formatting regressions.                                                                                                                                   |
| Frontend behavior tests             | PASS: 471 files, 3196 tests, after aliases, export and formatting changes.                                                                                                                                                       |
| Shared domain                       | PASS: Oxlint, typed ESLint, production/spec type checking, 216 tests and 100% of all four coverage metrics on every included file.                                                                                               |
| Backend unit/contract tests         | PASS: 157 suites, 713 tests.                                                                                                                                                                                                     |
| Backend HTTP E2E                    | PASS: 3 suites, 12 tests, with synthetic configuration outside the sandbox for local HTTP ports.                                                                                                                                 |
| Isolated PostgreSQL                 | PASS: migrations and all 10 suites / 68 tests; disposable Docker resources removed.                                                                                                                                              |
| Compiled/development module loading | PASS: public domain exports, shared DomainError identity and the development resolver.                                                                                                                                           |
| Lockfile                            | PASS: offline `npm ci --dry-run --ignore-scripts`; no transitive dependency upgrades retained.                                                                                                                                   |
| Policy source map                   | PASS: all 53 documents mapped and current; new format rules recorded in both code-rule documents.                                                                                                                                |
| Global lint                         | FAIL: 8 of 17 checks still fail on the debt below.                                                                                                                                                                               |
| Frontend quality gate               | FAIL: 10 error groups, 20 heuristic warnings.                                                                                                                                                                                    |
| Backend quality gate                | FAIL: 4/5 steps pass; lint remains red.                                                                                                                                                                                          |
| Backend coverage command            | FAIL despite 713 passing tests: measured global statements 65.35% and lines 62.65% are below the existing 77% / 75% thresholds. Full required changed-file coverage is therefore not certified for the mechanical backend batch. |

## Remaining work

The full repository is **not** clean and this is not an approval of all existing code. Self-review verdict for repository-wide adoption: **NEEDS_CHANGES**. Required missing evidence is kept open, including changed-file backend coverage outside the measured shared-domain scope.

1. Full frontend test/story compilation exposes **609 errors in 117 files**. Common causes include unchecked array/lookups, incomplete crypto-key mocks, mock/fixture contract mismatches and missing test imports. This check is now enforced; passing Vitest execution alone does not establish type safety.
2. Frontend Oxlint still includes 480 typed-mock findings, 434 extracted-unit findings, 216 layout findings and 144 single-export findings. Many remaining JSX callbacks/props need concern-specific hooks/components. These changes require targeted behavior tests rather than sweeping syntax fixes.
3. Backend Oxlint still includes 555 layout findings, 228 DTO/runtime-validation findings, 213 extraction findings and 148 single-export findings. Split units and schemas while tracing DI, scope, field projections, public contracts and actual persistence behavior.
4. Executable-logic colocation reports **395 frontend** and **225 backend/shared-domain** missing specs. These are candidate files to inspect; pure render-only JSX is excluded, and a spec's presence is not coverage evidence.
5. The strict AST scanner is clean for backend/shared domain. Four frontend findings remain: a dashboard registry suppression, two response assertions in the HTTP client, and a WebAuthn fixture assertion. The HTTP client needs real boundary decoding/validation, and the registry needs component separation; replacing assertions with false type predicates would conceal the problem.
6. Existing cross-feature/state ownership, runtime code in `types.ts`/barrels, named-pattern placement, design-token and explicit projection requirements still need bounded implementation work and review. Static checks do not prove authorization, lock ordering, privacy or transaction rollback.

No layout, content or UI interaction change was intended by the mechanical frontend batch; no new browser screenshots were collected. Browser E2E and visual evidence are not claimed. Source/alias changes were checked by TypeScript resolution, production build and the complete frontend behavior suite. The shared-domain changes do not own an HTTP/database entry point; higher-level integration was nevertheless exercised by backend HTTP and isolated PostgreSQL suites.
