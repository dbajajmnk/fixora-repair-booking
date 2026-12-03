# Fixora — Repair Booking
Fictional device diagnosis booking assessment. Development version: service and appointment selection; booking submission is not yet enabled.

## Local setup
Node.js 22, npm and Docker. Run `npm ci`, copy `.env.example` to `.env`, run `docker compose up -d --wait`, `npm run db:migrate`, `npm run db:seed`, and `npm run dev`. Open http://localhost:3000. Seed only creates slots on first setup. Never run `docker compose down -v` unless intentionally deleting demo data.
Verify with `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Database and HTTP integration checks run in CI against a dedicated fixora_test database.

## Product decisions
Availability before personal details reduces wasted entry. A live summary clarifies fee and duration; no final repair quote is implied. Shared technician capacity belongs to a database constraint, not UI state.

## Current implementation
Live database-backed service and future appointment selection, IST display, loading/empty/retry states and keyboard-native choices. Selection is not a reservation. Booking creation, cancellation, private access and final recording remain pending.

## Assistance disclosure
ChatGPT generated the starter, proposed design and architecture and implemented D03. Candidate generated and committed the dependency lockfile and verified local startup and incognito hydration. Further candidate contributions must be accurately recorded. No proprietary code or real customer information included.
See docs/API.md, docs/STANDARDS.md, docs/REQUIREMENTS.md, docs/DATABASE.md and docs/VERIFICATION.md.
