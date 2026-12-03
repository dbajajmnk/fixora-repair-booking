# Fixora — Repair Booking
Fictional device diagnosis booking assessment. Development version: service and appointment selection plus transactional booking API; contact form and private booking management are not yet connected.
## Setup
Node.js 22, npm and Docker. Run npm ci, copy .env.example to .env and generate a unique key with:
```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Set BOOKING_TOKEN_KEY in .env to the generated value and keep it stable across restarts. Start Docker and run docker compose up -d --wait, npm run db:migrate, npm run db:seed, npm run dev. Open http://localhost:3000. Seed only creates slots on first setup. Never run docker compose down -v unless intentionally deleting demo data.
Run npm run lint, npm run typecheck, npm test, npm run build. CI also verifies PostgreSQL and production HTTP APIs.
## Product decisions
Availability before contact details reduces wasted entry. Live summary clarifies diagnostic fee and duration; no final repair quote implied. Shared technician capacity is enforced in the database.
## Current implementation
Live service and appointment selection, IST, loading/empty/retry states, transactional booking API and secure retry credential storage. Selection is not a reservation. Contact form, private access, cancellation, final visual review and recording pending.
## Assistance disclosure
ChatGPT proposed design and architecture and implemented foundation, D03 and D04. Candidate generated and committed the lockfile and verified local startup and incognito hydration. Further contributions must be recorded accurately. No proprietary code or real customer information included.
See docs/API.md, docs/BOOKING-ENGINE.md, docs/STANDARDS.md, docs/REQUIREMENTS.md and docs/VERIFICATION.md.
