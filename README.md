# Fixora — Repair booking, made effortless

Fixora is a fictional repair-shop booking application that makes service selection, appointment availability and booking confirmation clear. Customers can manage a saved appointment using a private link, without creating an account.

| Service          | Fixed diagnostic fee | Duration   |
| ---------------- | -------------------: | ---------- |
| Phone diagnosis  |                 ₹299 | 30 minutes |
| Laptop diagnosis |                 ₹499 | 30 minutes |

The fee covers diagnosis, not the final repair quotation. Both services share one technician. No payment is collected.

## Setup instructions — run on a new computer

### 1. Install prerequisites

- [Git](https://git-scm.com/downloads)
- [Node.js 22](https://nodejs.org/) (the major version verified in CI), including npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) with Docker Compose, or Docker Engine with the Compose plugin on Linux

Start Docker before continuing. Open Windows Command Prompt (CMD), PowerShell or a terminal and verify:

```sh
git --version
node --version
npm --version
docker --version
docker compose version
docker info
```

No separate PostgreSQL installation, cloud account, paid service or external API key is required.

### 2. Clone the repository and install dependencies

```sh
git clone https://github.com/dbajajmnk/fixora-repair-booking.git
cd fixora-repair-booking
npm ci --include=dev
```

Run all remaining commands from this repository directory. If already cloned, enter the existing directory instead. Keep the committed `package-lock.json` intact.

### 3. Configure the local environment

On first setup, copy the example file to `.env`. Choose **one** command for your shell:

**Windows CMD**

```cmd
copy .env.example .env
```

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux**

```sh
cp .env.example .env
```

Do not overwrite an existing working `.env`. Open the file in a text editor (Windows CMD: `notepad .env`). Its expected structure is:

```dotenv
DATABASE_URL=postgresql://fixora:local_dev_only@127.0.0.1:5433/fixora
POSTGRES_PORT=5433
BOOKING_TOKEN_KEY=
```

The database credentials above are the disposable local defaults from Docker Compose, not production credentials. Generate a unique encryption key:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated 64-character hexadecimal value after `BOOKING_TOKEN_KEY=` in `.env`, then save the file. Keep the key private and stable across application restarts. Do not commit `.env` or share the generated key.

### 4. Start PostgreSQL

```sh
docker compose up -d --wait
docker compose ps
```

Expected: the `db` service is running and healthy. PostgreSQL is available on local port 5433 by default. If that port is occupied, choose a free port and update both `POSTGRES_PORT` and the port in `DATABASE_URL` before starting the container.

### 5. Create the database schema and seed sample data

```sh
npm run db:migrate
npm run db:seed
```

Both commands must finish successfully before proceeding. On a fresh database, seeding creates two services and six future 30-minute appointments (10:00 and 14:00 IST on each of the next three calendar dates). Repeated seeding preserves existing slots and bookings; it does not replenish expired appointments.

### 6. Start and open the application

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Both service cards should load. Select a service and a future appointment, then enter fictional contact details such as `Demo Customer` and `demo@example.test`. Confirm the booking, reload its private confirmation page and test cancellation. Do not use real contact information.

If port 3000 is occupied, stop the other application or use the local URL printed by Next.js. The automated HTTP/browser scripts expect port 3000 in their dedicated CI environment.

### 7. Stop, restart or run a production build

Stop the development server with `Ctrl+C`. To run the production build locally (with PostgreSQL still running):

```sh
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). Stop the application with `Ctrl+C`. To stop PostgreSQL without removing its stored data:

```sh
docker compose stop
```

For a later session, run `docker compose up -d --wait` followed by `npm run dev` (or `npm start` for the existing production build). Keep the same database volume and encryption key to retain booking access and retry behaviour.

### Troubleshooting

| Symptom                                  | What to check                                                                                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Docker connection error                  | Start Docker and run `docker info` again.                                                                                                                                                               |
| Missing `next` or `tsx`                  | Run `npm ci --include=dev` from the repository root.                                                                                                                                                    |
| Services fail to load                    | Run `docker compose ps`; verify `.env`, matching database ports, migration and seed output. Check the application terminal and `http://localhost:3000/api/services` (expected: JSON service catalogue). |
| Booking fails due to token configuration | Ensure `BOOKING_TOKEN_KEY` contains exactly 64 hexadecimal characters. Preserve the existing key for existing bookings.                                                                                 |
| No future appointments                   | Seed is intentionally non-destructive. For a fresh demonstration, use a separate disposable database as described in [the demo guide](docs/DEMO-GUIDE.md).                                              |

Never delete an existing database or its volume as a troubleshooting shortcut. Use fictional data only.

## Verify

Stop the development server (`Ctrl+C`) before running these checks.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm audit
npm audit --omit=dev
```

Run `npm start` to serve the production build. `npm run test:db` requires a dedicated `fixora_test` database; see [safe test instructions](docs/VERIFICATION.md). The full CI workflow runs the HTTP, restart and Chromium verification scripts against isolated fixtures, not a customer database.

**Verified baseline:** [personal GitHub Actions run 47535673361](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361), 5 December 2026, application commit `454ee22dc9f084525e903535044328a1dd496259`. All workflow stages passed, including 16 unit tests, 2 database integration tests, concurrent requests, retry recovery, application restart persistence and browser regression. The dependency audits reported zero vulnerabilities at that check time. The subsequent [documentation-release CI run 47655949462](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47655949462) also completed successfully at commit `e73bf08cded1a1ced210f8a5c5ae3e1c098bc61d`. See [the verification note](docs/VERIFICATION.md) for detailed baseline evidence and remaining manual checks. The complete historical secret/content scan is not confirmed; dependency audits are not a substitute for it.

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

| Document                             | Contents                                                          |
| ------------------------------------ | ----------------------------------------------------------------- |
| [Architecture](docs/ARCHITECTURE.md) | System boundaries, database, APIs, concurrency and security       |
| [Design](docs/DESIGN.md)             | Customer journey, visual system, recovery and effort reduction    |
| [Requirements](docs/REQUIREMENTS.md) | Assignment traceability and scope                                 |
| [Verification](docs/VERIFICATION.md) | Executed tests, concurrency/retry evidence and manual limitations |

The required demonstration recording must accompany the submission as a separate video or accessible link; see the demo guide. The original development history is preserved in this repository.
