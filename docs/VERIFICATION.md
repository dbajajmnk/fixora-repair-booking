# Verification ledger
## Accepted foundation
Commit 6c3a4b177327be0c113aef5819bbc259ef20bf22: CI runs 47060933429 and 47060924368 passed. Prior inspected run 47058769454 passed lint, typecheck, two unit and two PostgreSQL tests, repeat migrations and seed, production build; only missing tracked lockfile failed. Candidate generated and committed lockfile locally and confirmed startup and clean incognito hydration. PR #2 merged into dev.
## D03
Live public service and availability routes, client states, IST formatting and HTTP verification script implemented. CI execution pending at authoring time. No booking submission or token authorization yet. Browser verification of D03 and formatting baseline remain pending.

## D03 acceptance
CI runs 47062836731 and 47062800619 completed successfully for 0a354adad78fe01b249e45bf46651effcd3638d3. PR #4 merged into dev. Local visual verification remains pending.
## D04
Transactional booking endpoint, idempotency, token encryption and HTTP test script implemented. CI pending. Full private access, cancellation and contact-details UI remain pending. Tests use fictional data only.

## BUG-002
Candidate reported a local build failure at route configuration collection with DATABASE_URL missing. Replaced eager initialization with lazy accessors, added a configuration unit test and changed CI to build without runtime credentials. Configured project-specific Turbopack root. Fix verification pending.

## BUG-003 — Windows host port binding
Candidate reported Docker could not bind 127.0.0.1:5432; subsequent migration and seed failed. Exact Windows reservation or process ownership is not established. Compose now defaults to configurable POSTGRES_PORT=5433; example DATABASE_URL and README updated. Internal container port and persistent volume unchanged. Local Docker startup, migration and seed verification pending.

## D04 acceptance
CI runs 47066199687 and 47066192928 passed at a5c6e281d2eb021ab9ce9aff3d763ffe9a14b4d0; PR #6 merged. Build without credentials, HTTP booking concurrency and retry checks passed. Local Windows port correction still pending confirmation.
## D05
Private credential retrieval/cancellation, management page, fragment-based link and HTTP tests implemented. CI and local browser verification pending. Restart persistence test and contact form are remaining scope.

## D05 candidate local verification
Candidate reported npm ci success, Docker healthy on 127.0.0.1:5433, typecheck success, 8/8 unit tests passing, production build success and dev server ready. BUG-002 and BUG-003 original symptoms resolved. Latest migration/seed and browser journey not yet confirmed. ESLint reported one internal anchor navigation error; replaced anchor with Next Link (BUG-004), rerun pending. npm audit summary reports 4 moderate and 1 high vulnerabilities; advisory details and remediation pending. Do not use forced upgrades without review.

## D05 acceptance
CI 47068923066 and 47068914093 passed for 5025da1ae19ee2441f21785086b582f534084347. PR #8 merged. Dependency audit remains a release gate; Windows port and build symptoms verified resolved by candidate.
## D06
Contact form, validation, confirmation navigation, slot conflict recovery with retained input, same-key uncertain retries, and private page stale response protection implemented. Submission unit tests added. CI and real browser checks pending. Uncertain retry state is held in page memory; refreshing loses it, so users should retry before leaving. No real data or tokens in test evidence.

## D06 acceptance
CI runs 47073614392 and 47073575900 passed at f017f735b0262d1e22cebe5563741f2f68bd9c06; PR #10 merged. Candidate confirmed local seed and development server after correcting .env port mismatch (BUG-007). Full browser journey remains unverified.
## D07
Shared header and progress, responsive stylesheet, clearer stage headings, service pricing, loading indicators, live summary and confirmation hierarchy implemented. No new dependencies. Visual/browser and CI verification pending. Security audit, restart and durable uncertain retry remain release gates.

## D07 acceptance
CI runs 47077454248 and 47077414871 passed; PR #12 merged into dev. Browser visual acceptance remains pending.
## D08
Session-scoped pending submission recovery, request timeout, focus navigation, skip link and cancellation focus handling implemented. Storage tests added; CI and browser acceptance pending. Pending request data includes fictional contact details and a confidential retry key; it is kept in sessionStorage only during unresolved submissions, cleared after definitive results, not logged. Closing a tab or clearing storage may lose recovery data; no cross-device recovery. Storage failure blocks sending a new request rather than silently losing retry protection. No auto-submit after reload.

## D08 acceptance
CI runs 47078081725 and 47078045966 passed; PR #14 merged.
## D09
Added isolated pinned browser tool installation, Chromium checks, axe scans, responsive screenshots, conflict and lost-response replay checks, server restart verification and full/production audit summaries. Execution pending. Browser tooling is installed separately from the application lockfile. Screenshot artifacts use fictional contacts only and exclude browser address bars. No performance or accessibility score claimed. Dependency remediation pending advisory review.

## D09-B remediation
Runs 47079401051 and 47079363477 failed at lint (eight CommonJS require errors); browser and restart steps skipped. Audit found one high production finding in drizzle-orm (<0.45.2) and four moderate development findings associated with drizzle-kit/esbuild loader chain. Pin ORM 0.45.4 and remove unused drizzle-kit; SQL migrations remain unchanged. Limit CommonJS lint exception to two standalone scripts; improve browser error diagnostics and service selector. Candidate lockfile must be regenerated and committed; temporary CI bootstrap uploads it and fails final gate if it differs from tracked file. High-severity audit gates added. No remediation success claimed until new locked install, audit and regression results are observed.

## D09-C
Runs 47081688427 and 47081674735 failed; inspected job 144166992439 passed lint, typecheck, unit tests, database tests, migration/seed, production build and live HTTP checks after candidate lockfile bootstrap. npm installation reported zero vulnerabilities. Browser installation failed because pinned Playwright does not support ubuntu26.04-x64. Pin CI runner to ubuntu-24.04 and execute restart verification before browser tooling setup. Candidate lockfile still must be committed; browser and restart acceptance pending.

## D09-D lockfile closure
Recovered package-lock.json from candidate-lockfile artifact 15706972179 (run 47081982827). Reconstructed blob independently and verified exact Git blob SHA 1f8a3a5875065fa2752d30222ab0f12a1c6dc8d4 against downloaded artifact bytes (SHA-256 9f48b98e0029e296d49efbb9627c9268d3874d110a8a1d7196db3602178fdd90). Commit exact generated lockfile; restore strict npm ci with no bootstrap fallback. Final CI pending.

D09-D run 47081982827 verified restart persistence and installed Chromium; six service viewport screenshots plus appointment and details screenshots were generated. The browser run reached filled details and timed out awaiting the first confirmation heading. Initial service, appointment and details axe scans and widths passed; confirmed/cancelled and conflict/replay remain unverified. Root cause is not yet proven. A suspected direct Host vs normalized Next URL origin mismatch is addressed with shared same-origin validation, explicit same-origin HTTP tests and sanitized browser status diagnostics. Skip navigation now focuses main without replacing the private credential fragment. Desktop/mobile screenshots reviewed: coherent hierarchy and readable prices; mobile confirmation action requires scrolling. Further browser acceptance pending.

## D09-E acceptance
Both 47082813775 and 47082804486 passed at 69f687fd231efe4a2e0b8622d1160d1e50466a0b with strict npm ci, 15 unit tests, 2 database tests, live HTTP, restart persistence, six viewport widths, five axe scans, booking, cancellation, competing browsers and lost-response replay. Full and production audits reported zero vulnerabilities. PR #16 merged into dev. Candidate confirmed Windows build and dev startup. D09-F candidate changes move the single existing CTA into a mobile fixed dock with reserved page space, retain full summary in document flow, add viewport assertions and a single-sample production browser timing artifact. No field performance claim; new CI pending.

## D10-A
Evaluator README, database documentation, acceptance summary and candidate demonstration guide updated. Mobile run 47086944754 passed, including 15 unit tests, 2 database tests, mobile action visibility, browser suite, restart persistence and zero audit findings. Observed single sample: response start 4 ms, DOM loaded 9 ms, load 22 ms, navigation transfer 300 bytes, confirmation 103 ms. Not a cold-load or field performance measurement. Final release CI, recording and candidate review pending.

## D10-C1 cancellation refinement
PR #21 merged after both integration runs 47088156614 and 47088146144 passed. Native confirmation and success dialogs added with safe initial focus, Escape dismissal, pending request guard, retryable failure, explicit return home and preserved private history. Browser suite extended for dismissal, focus restoration, injected failure, successful retry, success dialog, home navigation and original-link reopening. New CI pending; no backend schema or dependency changes.

## D10-C2
Cancellation modal runs 47090845855 and 47090808885 passed; PR #23 merged. Candidate screenshot confirms local phone booking, fee and IST details. Candidate requested desktop-specific layout; implemented two-column booking management with stacked mobile layout, clear Back to home navigation and visible desktop cancellation. Added geometry checks, viewport overflow checks, desktop action reachability and mobile/desktop axe/screenshot coverage for both confirmed and cancelled pages. New CI pending. No API, database or dependency changes.

## D10-C5 state-specific receipts
Main release 1f0d0b6598002211f6f40b9f8de6748406a3b2d6 passed post-merge CI 47093101094. Cancelled management summary now displays zero cancellation charges, historical diagnosis fee and explicit home navigation; copy-link guidance and refresh/cancel actions are omitted. Original private credential and confirmed controls remain unchanged. Browser assertions cover state-specific controls, fee, original-link reopening and cancelled receipt home navigation. New regression pending. Local missing next/tsx executables reported separately; local npm ci outcome not confirmed.

## D10-C6 UI consistency
PR #28 passed both workflows 47096368708 and 47096352648 and merged. Candidate screenshot showed redundant card selection shadow and pointer focus outline, and requested removal of decorative primary arrows plus DRY/SOLID/KISS/YAGNI. Shared selection border, keyboard-only card focus, common primary button CSS and plain primary labels implemented. Added browser assertions for pointer selection, keyboard focus and shared arrow-free actions. New CI pending; no backend or dependency change.

UI consistency runs 47100147991 and 47100134465 passed before additional input refinement. Candidate reported double borders on invalid focused fields. Consolidated field border/focus/error states, removed duplicate field border override, kept validation focus and autocomplete, added browser assertions and validation screenshot. New CI pending.

## D10-C8 cross-screen review
Inspected current home/booking pages, shared header/progress, global stylesheet and browser suite. Found cascade specificity risk on destructive hover, duplicate positioning and control definitions, inconsistent radio marker and text-input focus distinction. Consolidated shared control geometry, semantic hover colours, native radio markers, redundant CSS and mobile dock positioning. Added hover/geometry regression assertions. No business/API changes. New CI pending.

## Final acceptance: copy feedback
Candidate observed persistent copy-success panel. Replaced it with a 2.5-second in-button success state and polite screen-reader status; clipboard failure retains actionable fallback. Timer is reset on repeat clicks, credential refresh and unmount; stale async responses are ignored. Browser regression uses controlled clipboard success/failure and verifies restoration. Fresh CI pending; actual OS clipboard still a manual check.

## Final acceptance: expanded state coverage
Both copy-feedback runs 47106579751 and 47106568750 passed; candidate confirmed actual local feedback. Added isolated browser routing for service/slot loading, 503, empty and retry, private missing credential/loading/503/retry; captures mobile and desktop screenshots and axe checks. Added captures for cancellation error and interrupted/reload recovery. No application business logic change. Updated proposed automation to a staff preparation list (documented only), requirement wording and candidate contribution. Latest CI pending; visual inspection and recording not completed.

## F02 code and security review
Reviewed routes, request validation, token cryptography, origin checking, pool configuration, availability queries, SQL constraints, booking/cancellation transactions, browser recovery, package manifest and workflow. Consolidated duplicate client/server contact validation into a pure shared module, keeping server validation mandatory; regression compares both boundaries. Narrowed booking SQL projections to avoid retrieving unnecessary contact data and computes hash before acquiring connection. No architecture rewrite. Fresh CI pending. Local-only limitations (bearer possession, stable key, session recovery, no rate limiting or deployment hardening) remain documented.

## F03 visual review
Runs 47123465344 and 47123452312 passed; detailed logs verified 16 unit and 2 database tests, expanded recovery, restart, build, lint/typecheck and zero reported dependency audit findings. Inspected five contact sheets containing 40 actual PNG captures from artifact 15731951908. Corrected cramped tablet card layout and programmatic static heading outline, preserved interactive focus. Added short-viewport field reveal and responsive card geometry assertions. Fresh CI pending; actual phone keyboard, zoom, screen reader and recording remain separate manual checks.

## F04 documentation closure
Verified final visual application commit 6e37bbd: CI 47124394632 and 47124385204 success, 16 unit/2 DB, public/private recovery, restart, production build and zero reported dependency vulnerabilities. Consolidated evaluator-facing README, verification note, assignment traceability and release checklist; recording guide explicitly requires persisted-state demonstration. Documentation-only update, fresh CI pending. Final local manual checks and recording not claimed complete.

## BUG-012
Candidate reported inconsistent keyboard selection border after main release. Replaced separate external focus rings with shared contiguous border treatment across interactive controls; added CSS-state browser assertions for service, slot, valid/invalid fields, action variants, navigation and dialog controls. No backend, dependency or schema changes. Fresh branch CI and candidate local check pending.
