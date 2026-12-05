# Verification note

## Latest verified application source (2026-12-03)

Release candidate `f4a9448200c1b18ccb05243dd830e6c5a82fb00a`: [release CI 47136906309](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47136906309) and [integration CI 47136859659](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47136859659) passed before merge into main at `3e758f29a2720287bb22d1ad3bb8fc10c913bd59`. Main and dev trees were confirmed identical; post-merge workflow 47137647076 was still running at documentation authoring. Detailed counts below were independently observed in earlier main CI [47126816524](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47126816524).

| Check | Observed result |
|---|---|
| Locked dependency installation, lint, typecheck, production build | Passed |
| Unit tests | 16 passed, 0 failed |
| PostgreSQL integration tests | 2 passed, 0 failed |
| Repeat migration and seed | Passed |
| Live HTTP APIs and restart persistence | Passed |
| Chromium browser regression | Passed |
| Full and production npm audits | Zero reported vulnerabilities at check time |

## Concurrency and retry verification

- `scripts/verify-booking-api.ts`: live HTTP competing requests for the same slot across services; exactly one succeeds and one returns 409. Same normalized payload and key replay returns the original receipt; changed payload with the same key is rejected. Server-authoritative pricing and invalid requests are checked.
- `scripts/browser-verify.cjs`: two isolated browser contexts compete for one slot. The loser selects another appointment; both name and email remain populated. A response is deliberately lost after a real server commit; reload restores the pending request and the identical key replays with HTTP 200, without a duplicate booking.
- `scripts/verify-private-api.ts`: private credential rejection, cancellation, repeat cancellation, rebooking and past appointment behavior.
- `scripts/verify-restart.cjs`: application process restarts preserve confirmed and cancelled state. A database-volume restart was not independently tested.

The workflow provisions an isolated PostgreSQL instance and starts the production build. These are executed tests, not hypothetical scenarios.

## UI evidence

Service view checked at 320, 375, 390, 768, 1024 and 1440px; management layout at 320, 390, 768, 1024 and 1440px. Browser assertions cover interactive focus, validation, cancellation dialogs, copy feedback, tablet card geometry, mobile action visibility, and field reveal above the dock in a short simulated viewport. Loading, empty and error states use controlled API responses; this does not prove real database outage recovery.

[Earlier actual browser artifact (40 PNGs)](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47123465344/artifacts/15731951908) was reviewed as contact sheets; findings led to the final tablet/static-heading changes. Final visual inspection of those changes remains separate from passing geometry tests.

## Effort and performance

Conflict scenario: 0 contact fields re-entered; two fields retained. Two re-entered fields without retention is a counterfactual, not a measured baseline. Staff preparation list is proposed only. No measured time savings, conversion improvement or staff-hours claims.

Earlier run [47086944754](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47086944754) recorded one loopback sample: response start 4 ms, DOM content loaded 9 ms, load 22 ms, navigation transfer 300 bytes, confirmation 103 ms. Cache reuse possible; not total asset size, cold-load benchmark or field Core Web Vitals.

## Manual versus automated

Candidate confirmed Windows/Docker setup, environment correction, migration/seed, build/dev startup, incognito behavior and revised clipboard feedback. Candidate supplied UI observations. Real mobile keyboard, browser zoom, screen reader, final fresh local clone and screen recording are not claimed complete. Axe checks do not certify full WCAG compliance. Final cleanup release verification and recording remain outstanding. Candidate confirmed the interaction-border correction locally; both feature workflows 47135437688 and 47135418513 passed.

## Development history
The detailed engineering ledger and audit documents remain available at [the pre-consolidation commit](https://github.com/techlambda-services/fixora-repair-booking/tree/f4a9448200c1b18ccb05243dd830e6c5a82fb00a/docs). They were consolidated for readability, not erased. Closed issues, merged pull requests and historical CI outcomes remain intact.
