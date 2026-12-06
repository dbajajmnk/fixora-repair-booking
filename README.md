# Fixora — Repair booking, made effortless

Fixora is a fictional repair-shop booking application that makes service selection, appointment availability and booking confirmation clear. Customers can manage a saved appointment using a private link, without creating an account.

| Service | Fixed diagnostic fee | Duration |
| --- | ---: | --- |
| Phone diagnosis | ₹299 | 30 minutes |
| Laptop diagnosis | ₹499 | 30 minutes |

The fee covers diagnosis, not the final repair quotation. Both services share one technician. No payment is collected.

## Run locally

**Prerequisites:** Node.js 22 or compatible newer version, npm, Git, Docker with Compose. Use fictional contact details only.

```sh
git clone https://github.com/dbajajmnk/fixora-repair-booking.git
cd fixora-repair-booking
npm ci
```

Copy `.env.example` to `.env` before the first run. On Windows CMD use `copy .env.example .env`, on PowerShell use `Copy-Item .env.example .env`, and on macOS/Linux use `cp .env.example .env`. Do not overwrite a working environment.

Generate a unique encryption key:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set `BOOKING_TOKEN_KEY` in `.env` to the generated value. Keep the key private and stable across restarts. The example database uses loopback port 5433; keep `DATABASE_URL` and `POSTGRES_PORT` aligned.

```sh
docker compose up -d --wait
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). First setup seeds six future 30-minute appointments, at 10:00 and 14:00 IST on the next three calendar dates. Repeat seeding preserves existing slots and bookings; it does not replenish expired appointments.

For a new demonstration after the seed horizon expires, use a separate disposable database as described in [the demo guide](docs/DEMO-GUIDE.md). Do not delete an existing database or its volume. If services fail to load, check `docker compose ps`, the `.env` database host and port, and successful migration/seed output.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm audit
npm audit --omit=dev
```

Stop the development server before building. Run `npm start` to serve the production build. `npm run test:db` requires a dedicated `fixora_test` database; see [safe test instructions](docs/VERIFICATION.md). The full CI workflow runs the HTTP, restart and Chromium verification scripts against isolated fixtures, not a customer database.

**Verified baseline:** [personal GitHub Actions run 47535673361](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361), 5 December 2026, application commit `454ee22dc9f084525e903535044328a1dd496259`. All workflow stages passed, including 16 unit tests, 2 database integration tests, concurrent requests, retry recovery, application restart persistence and browser regression. The dependency audits reported zero vulnerabilities at that check time. See [the verification note](docs/VERIFICATION.md) for evidence and remaining manual checks.

## Three product decisions

1. **Explain the service before asking for details.** Show plain-language descriptions, fixed diagnostic prices and duration to avoid uncertainty about what a customer is buying.
2. **Show availability before contact information.** A live appointment list, progress indicator and booking summary reduce wasted typing. If a slot is taken, the customer can select another without re-entering their name or email.
3. **Make confirmation and cancellation self-service.** Show an explicit confirmed state, the visit details and a private link with clear instructions. Customers can revisit or cancel a future booking without contacting staff.

## Architecture and trade-offs

Next.js App Router integrates React, TypeScript and Node.js HTTP routes in one application. PostgreSQL stores the service catalogue, appointment slots and bookings. Drizzle provides schema mappings; parameterized `pg` queries and SQL migrations implement transactional rules.

The server owns price, duration and availability. A request-key advisory lock serializes identical retries; a slot-row lock and partial unique index prevent two confirmed bookings for the same slot across services. The private link carries a random 256-bit credential in a URL fragment, validated through a bearer header. The database retains a digest and authenticated encrypted token, enabling access and safe replay without storing the raw credential. See [architecture](docs/ARCHITECTURE.md).

## Reducing effort

Three friction points are unclear service choices, repeated contact entry after a slot conflict, and staff handling booking-status or cancellation requests. Fixora addresses them with descriptive service cards, retained contact details and private self-service. In the automated conflict scenario, **zero contact fields needed re-entry; both fields were retained**. This is an observed count, not a measured time saving.

A proposed next improvement is an automatically generated chronological staff preparation list of upcoming confirmed appointments, excluding cancellations. It is a documented proposal only. A future pilot could measure preparation interventions per visit and compare them with a baseline. See [design and measurement rationale](docs/DESIGN.md).

## Assumptions and limitations

- One technician, 30-minute visits, Asia/Kolkata shop time and six initial future slots. Availability is a snapshot, not a temporary reservation. The seed horizon is intentionally fixed.
- Anyone who possesses the private link can access the booking and cancel an eligible future appointment. Keep the link and retry key confidential. There is no account, credential revocation or automatic notification system.
- An unresolved submission is saved in same-tab session storage, including contact details, to enable explicit retry with the original request key. Closing the tab or clearing storage may lose recovery. There is no automatic resubmission.
- This is a local assessment, not a production deployment. HTTPS, reverse-proxy trust, abuse controls, credential lifecycle and database logging policies require review before public hosting. Automated accessibility scans do not establish full WCAG compliance.
- Payments, email/SMS delivery, administration, chat, reviews, maps, multiple technicians, recurring calendars and full authentication are intentionally excluded.

## AI assistance and candidate contributions

ChatGPT provided substantial assistance with planning, architecture, implementation, tests, GitHub operations, diagnostics and documentation. The candidate selected the project workflow, generated and committed the initial lockfile, performed Windows/Docker setup and local checks, corrected the database port configuration, identified UI consistency issues, verified revised interaction and copy feedback, migrated the verified source to the personal GitHub account, confirmed local execution and reported completing the two-customer conflict scenario. The later security-remediated lockfile was AI-assisted. These contributions are disclosed rather than represented as unaided work; manual checks are distinguished from automated evidence in the verification note.

## Documentation

| Document | Contents |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | System boundaries, database, APIs, concurrency and security |
| [Design](docs/DESIGN.md) | Customer journey, visual system, recovery and effort reduction |
| [Requirements](docs/REQUIREMENTS.md) | Assignment traceability and scope |
| [Verification](docs/VERIFICATION.md) | Executed tests, concurrency/retry evidence and manual limitations |
| [Demo guide](docs/DEMO-GUIDE.md) | Local recording preparation and submission checks |

The demonstration recording is supplied separately with the submission. The original development history is preserved in this repository.
