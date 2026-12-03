# Fixora — Repair Booking
Fictional device diagnosis booking assessment. Development version: complete service, appointment, contact, confirmation and private cancellation journey; browser and release verification pending.
## Setup
Node.js 22, npm and Docker. Run npm ci, copy .env.example to .env and generate a unique key with:
```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Set BOOKING_TOKEN_KEY in .env to the generated value and keep it stable across restarts. Start Docker and run docker compose up -d --wait, npm run db:migrate, npm run db:seed, npm run dev. Open http://localhost:3000. Seed only creates slots on first setup. Never run docker compose down -v unless intentionally deleting demo data.
Run npm run lint, npm run typecheck, npm test, npm run build. CI also verifies PostgreSQL and production HTTP APIs.
## Local PostgreSQL port troubleshooting
Docker maps host port 5433 to container port 5432 by default, bound to loopback only. Existing .env files are not updated automatically: set POSTGRES_PORT=5433 and DATABASE_URL=postgresql://fixora:local_dev_only@127.0.0.1:5433/fixora, preserving your existing BOOKING_TOKEN_KEY. If 5433 is unavailable, choose another free host port and update both settings. Run docker compose down (without -v), docker compose up -d --wait, docker compose ps, npm run db:migrate, npm run db:seed. Stop if the database is not healthy. Do not remove volumes or unrelated PostgreSQL services. CI uses its own PostgreSQL service on port 5432; no change required.
## Product decisions
Availability before contact details reduces wasted entry. Live summary clarifies diagnostic fee and duration; no final repair quote implied. Shared technician capacity is enforced in the database.
## Current implementation
Live service and appointment selection, IST, loading/empty/retry states, transactional booking API and secure retry credential storage. Selection is not a reservation. Private access and cancellation endpoints and management page are implemented. The private link is /booking#TOKEN, where TOKEN is the returned privateToken; keep it confidential. Contact form submits the booking and navigates to its private confirmation link. Slot conflicts preserve contact fields. Uncertain network failures reuse the original request key and lock edits until the outcome is resolved; pending requests are retained in sessionStorage for reload recovery within the same tab. Closing the tab or clearing browser storage may lose recovery data. Only fictional contact details should be used; the retry key is confidential. Recovery requires explicit retry, never automatic submission. Final visual review and recording remain pending.
## Assistance disclosure
ChatGPT proposed design and architecture and implemented foundation, D03 through D08. Candidate generated and committed the lockfile and verified local startup and incognito hydration. Further contributions must be recorded accurately. No proprietary code or real customer information included.
See docs/API.md, docs/BOOKING-ENGINE.md, docs/STANDARDS.md, docs/REQUIREMENTS.md and docs/VERIFICATION.md.
