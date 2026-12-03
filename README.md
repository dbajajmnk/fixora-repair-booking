# Fixora — Device diagnosis booking

A responsive, fictional repair-shop booking application. Choose a phone (₹299) or laptop (₹499) diagnosis, select a live appointment, enter two contact fields and confirm. Both visits last 30 minutes. No upfront payment; the fee is for diagnosis, not a final repair quotation. A private link lets the customer revisit or cancel a future appointment for free.

## Run locally

Prerequisites: Node.js 22, npm, Docker with Compose. Use fictional data only.

```sh
npm ci
```
Copy `.env.example` to `.env` (Windows CMD: `copy .env.example .env`; PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Do not overwrite an existing working environment.

Generate a unique encryption key:
```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Set `BOOKING_TOKEN_KEY` in `.env` to that value; keep it private and stable across restarts. The example connects to loopback port 5433. Keep DATABASE_URL and POSTGRES_PORT in sync.

```sh
docker compose up -d --wait
npm run db:migrate
npm run db:seed
npm run dev
```
Open http://localhost:3000. On first setup, the seed creates six nonoverlapping slots (10:00 and 14:00 IST on the next three dates). Repeat seed preserves data; it does not replenish expired slots. For a clean demo after expiry, use a fresh disposable database, not a database containing bookings.

If migration fails, verify Docker health and the host/port/user in .env. Never delete volumes as a troubleshooting shortcut. Stop the dev server before running the production build.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```
GitHub Actions provisions a dedicated PostgreSQL test database, verifies the locked installation, repeat migrations/seed, integration tests, production HTTP APIs, restart persistence and isolated Chromium journeys with axe scans. Browser scripts deliberately target CI fixtures; do not run against personal or production data.

[Verified application CI](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47124394632) and [second workflow](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47124385204): 16 unit tests, 2 database integration tests, live API concurrency and replay, restart persistence, browser recovery and responsive checks, zero reported full/production npm audit findings. See [verification summary](docs/ACCEPTANCE.md) for exact evidence, manual checks and limitations. Check Actions for the final release commit.

## Architecture and decisions

Next.js App Router, React, TypeScript, CSS, PostgreSQL, pg and Drizzle schema mappings. SQL migrations are authoritative; no separate ORM migration generator. Route handlers validate input and call transaction services; the database owns fees, duration and availability.

1. **Availability before contact:** live slots and a running summary reduce wasted typing and ambiguity.
2. **One shared technician:** transaction-scoped request-key lock, slot-row lock and partial unique index ensure at most one confirmed booking per slot across both services. Same-key replay with the same normalized payload returns the original receipt; a changed payload is rejected.
3. **Private self-service:** random 256-bit credential in a URL fragment, stored as digest plus authenticated encrypted ciphertext for replay. Private endpoints require a bearer credential; future cancellation releases capacity and preserves history.

See [API](docs/API.md), [booking engine](docs/BOOKING-ENGINE.md), [database](docs/DATABASE.md) and [design rationale](docs/DESIGN.md).

## Reduce customer and staff effort

Three sources: ambiguous fees/service choice, re-entering contact details after slot contention, staff intervention for booking status or cancellation. The live summary, retained details on conflict, and private self-service address these. In the tested conflict scenario, **both contact fields remained populated (zero re-entry)**; this is a deterministic observation, not a measured time-saving claim. A proposed next step is a lightweight staff preparation list generated from upcoming confirmed appointments, excluding cancelled visits; this is a documented idea only, with no dashboard or notification delivery implemented.

## Boundaries

Assumptions: the shop has one technician, appointment availability is a live snapshot rather than a reservation, and the six seeded appointments occur at 10:00 and 14:00 IST on the next three calendar dates. This demo uses a fixed seed horizon; no payments, SMS/email delivery, admin, accounts or multiple technicians. Anyone possessing the private link can access/cancel the booking. Keep links and retry keys confidential. Same-tab session storage holds the unresolved request including contact fields until definitive resolution; clearing storage or closing the tab can lose recovery. No automatic resubmission. Direct hosting is assumed; HTTPS, trusted proxy configuration, rate limits and credential lifecycle would need review for public deployment. Automated axe scans are not a full accessibility certification. Performance samples are loopback measurements, not field Core Web Vitals.

## AI assistance

ChatGPT assisted substantially with planning, architecture, code, tests, GitHub changes, diagnostics and documentation. The candidate selected the repository/stack workflow, generated and committed the initial lockfile, ran Windows/Docker setup, corrected the local environment port and verified seed, build and dev startup and incognito hydration. The candidate also identified redundant selection/input borders, unnecessary button arrows, and persistent copy feedback; they confirmed the revised copy feedback locally. The later security-remediated lockfile and CI implementation were assisted. No claim of unaided implementation or manually verified results not actually observed. Candidate review and demonstration recording remain separate submission tasks.

[Requirements traceability](docs/REQUIREMENTS.md) · [Verification ledger](docs/VERIFICATION.md) · [Recording guide](docs/DEMO-GUIDE.md).
