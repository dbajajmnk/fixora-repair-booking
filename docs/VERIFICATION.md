# Verification note

## 1. Executed submission-repository evidence

- Repository: [dbajajmnk/fixora-repair-booking](https://github.com/dbajajmnk/fixora-repair-booking)
- Application baseline: [`454ee22dc9f084525e903535044328a1dd496259`](https://github.com/dbajajmnk/fixora-repair-booking/commit/454ee22dc9f084525e903535044328a1dd496259)
- Executed workflow: [47535673361](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361), 5 December 2026; completed successfully. [Job log](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361/job/145722397524).
- The personal migration preserved the original development commit history and the application source tree. The results below are from the personal repository, not merely copied historical results. A later documentation-only commit does not retrospectively become the tested commit; check Actions for its own run.

| Executed check | Observed result |
| --- | --- |
| Locked `npm ci`, lint and TypeScript check | Passed |
| Unit tests | 16 passed, 0 failed |
| Repeat migration and seed | Passed; two services, six future 30-minute slots over three dates |
| PostgreSQL integration tests | 2 passed, 0 failed |
| Production build without runtime database configuration | Passed |
| Live HTTP API checks | Passed |
| Application restart verification | Confirmed and cancelled booking state survived two restarts |
| Chromium and axe verification | Passed |
| Tracked lockfile consistency | Passed |
| Full and production npm audits | Zero vulnerabilities reported at check time |

[Dependency audit artifact](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361/artifacts/15938384469) · [Browser captures artifact](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361/artifacts/15939188024). Artifacts may require GitHub sign-in and are subject to retention; the run and source scripts remain the primary evidence.

## 2. Critical invariant: simultaneous customers for one slot

**Setup:** CI starts the production application against an isolated PostgreSQL `fixora_test` database. `scripts/verify-booking-api.ts` reads an available slot and sends two POST requests through `Promise.all`, using different UUID request keys and different services (phone and laptop), against the same slot.

**Assertions and observed results:**

| Assertion | Result |
| --- | --- |
| Status codes, regardless of winner | Exactly one `201`, one `409` |
| Rejected request | `SLOT_UNAVAILABLE` |
| Winning fee and duration | Server catalogue fee and 30 minutes |
| Client-supplied fee override | Ignored |
| Database invariant | One confirmed booking per slot; a second confirmed record is rejected |
| Cancellation | Releases capacity; new booking can use the same slot |

The database integration test independently attempts concurrent inserts into the same slot, checks one success and PostgreSQL unique violation `23505` (`uq_confirmed_slot`), verifies a single confirmed row and rebooking after cancellation. Its second test verifies the overlapping-slot exclusion constraint.

The browser suite separately exercises two isolated browser contexts, verifies the conflict recovery and checks that both contact fields remain populated. **Observed re-entry count: zero fields.**

## 3. Critical recovery: retried submission

| Test in executed suite | Observed result |
| --- | --- |
| Same request key and normalized payload, sequential retry | `200`, original receipt and private credential, replay flag true |
| Same key and payload, two simultaneous requests | `201` and `200`, identical receipts |
| Same key with changed customer name | `409 IDEMPOTENCY_CONFLICT` |
| Record count across concurrency and retry fixtures | Two booking rows total: one winner in the first scenario and one in the independent retry scenario; no extra retry row |
| Lost response after actual server commit | Browser intercepts response, restores pending request after reload and obtains a `200` replay |
| Replay of cancelled booking | Existing cancelled status; no new booking |

The UI prevents duplicate in-flight submissions. Concurrent HTTP retry coverage proves the server-side idempotency property; a separate rapid manual double-click test is not claimed complete. The exact client retry boundaries are explained in [architecture](ARCHITECTURE.md).

## 4. Other automated evidence

| Source | Coverage |
| --- | --- |
| [`tests/unit/`](../tests/unit/) | Validation, money, availability, key handling, pending storage, token/link handling and origin policy |
| [`tests/integration/database.test.ts`](../tests/integration/database.test.ts) | PostgreSQL uniqueness, rebooking, overlap constraints |
| [`scripts/verify-seed.ts`](../scripts/verify-seed.ts) | Catalogue fee/duration, six future 30-minute slots over three shop dates |
| [`scripts/verify-api.ts`](../scripts/verify-api.ts) | Public service/availability contracts |
| [`scripts/verify-booking-api.ts`](../scripts/verify-booking-api.ts) | Real HTTP concurrency, fees, retries, invalid and past slots |
| [`scripts/verify-private-api.ts`](../scripts/verify-private-api.ts) | Private credential rejection, origin checks, repeated cancellation, rebooking, cancelled replay, past cancellation |
| [`scripts/verify-restart.cjs`](../scripts/verify-restart.cjs) | Application process restart persistence |
| [`scripts/browser-verify.cjs`](../scripts/browser-verify.cjs) | Responsive geometry, axe scans, validation, confirmation, reload, cancellation dialogs, copy feedback, focus states, conflict retention, loading/empty/error recovery and lost-response replay |
| [`.github/workflows/quality.yml`](../.github/workflows/quality.yml) | Reproducible orchestration, locked install, build and audit gates |

Service view widths: 320, 375, 390, 768, 1024 and 1440px. Management view widths: 320, 390, 768, 1024 and 1440px. The suite includes short-viewport field reveal and interactive focus assertions. Controlled API error responses exercise the recovery UI; they are not real production outage tests. The restart test restarts the application, not the database volume. Complete latest screenshot visual inspection is unconfirmed; automated geometry and axe do not constitute full visual or accessibility certification.

## 5. Reproduce checks safely

After following [local setup](../README.md), run:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm audit
npm audit --omit=dev
```

Stop `npm run dev` before building. For the complete suite, use the repository's GitHub Actions workflow, which provisions isolated fixtures and executes the scripts in order.

For optional local PostgreSQL integration tests, use a separate temporary PostgreSQL container, **not** the existing booking database. The following Windows CMD example uses a free loopback port 5434 and an explicitly named `fixora_test` database. The credential is a fictional, disposable local test value only:

```cmd
docker run --rm -d --name fixora-verify-db -e POSTGRES_DB=fixora_test -e POSTGRES_USER=fixora -e POSTGRES_PASSWORD=ci_only -p 127.0.0.1:5434:5432 postgres:16
docker exec fixora-verify-db pg_isready -U fixora -d fixora_test
```

Repeat the readiness check until it accepts connections. Use another unused port/container name if necessary. Then run:

```cmd
set "TEST_DATABASE_URL=postgresql://fixora:ci_only@127.0.0.1:5434/fixora_test"
npm run test:db
set TEST_DATABASE_URL=
docker stop fixora-verify-db
```

The integration tests create and drop an isolated schema inside `fixora_test`; the temporary container is removed on stop. Never substitute a customer database. The optional local commands above are reproducibility instructions, not a claim that a fresh Windows run has been executed. Use the full CI workflow for HTTP/browser/restart scripts, which assume dedicated fixtures and may create/delete test records.

## 6. Manual acceptance and limitations

Candidate-reported observations are distinct from independently inspected CI evidence:

| Manual observation | Status |
| --- | --- |
| Windows/Docker setup, port configuration, initial migration/seed, startup and incognito behaviour | Candidate-confirmed during development |
| Revised copy feedback and shared interaction-border correction | Candidate-confirmed |
| Migration to the personal GitHub account and local application execution after configuration recovery | Candidate-confirmed; source migration independently verified by Git tree comparison |
| Two customers competing for the same slot, including recovery | Candidate reported completion on 5 December; automated concurrency and retention evidence also passed independently |
| Final rapid double-click, 200% zoom, real mobile keyboard, screen reader, complete contrast/reduced-motion inspection | Not confirmed as manual tests |
| Complete latest browser artifact visual review | Not confirmed |
| Complete historical secret/content scan and database/application logging audit | Not confirmed |
| Final recording and viewer access | Not yet confirmed |

The current tracked tree was inspected for unwanted environment files, dependency/build output and obvious sensitive filenames; this is not a full history/content scan. CI uses fictional fixtures and intentionally triggers database constraint errors. Production logging configuration would require further review to avoid recording sensitive query parameters. Dependency audit results are point-in-time and do not prove the application is free of all security defects.

## 7. Interpretation and history

The verified application meets the tested booking invariant and recovery paths. No unmeasured time-saving claim, invented test count, full WCAG conformance claim or production readiness certification is made. Zero contact-field re-entry is an observed test result; staff preparation automation is proposed only.

The original development commits remain in the personal repository. Earlier CI runs and internal audit documents are historical development evidence, not the primary submission acceptance baseline. The pre-consolidation documentation is available at [historical commit f4a9448](https://github.com/dbajajmnk/fixora-repair-booking/tree/f4a9448200c1b18ccb05243dd830e6c5a82fb00a/docs).
