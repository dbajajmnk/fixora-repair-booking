# Fixora — Repair Booking
Fictional take-home assessment; foundation only, not a complete booking application.

## Local setup
Use Node.js 22, npm and Docker. Run `npm install`, copy `.env.example` to `.env`, then `docker compose up -d --wait`, `npm run db:migrate`, `npm run db:seed`, and `npm run dev`. Open http://localhost:3000. Run `npm run typecheck` and `npm run build`. Lockfile and runtime checks pending. Never use `docker compose down -v` unless intentionally deleting demo data.

## Design decisions proposed for candidate review
- Availability before personal details reduces wasted entry.
- A live summary makes price and duration explicit; no final repair quote is implied.
- Shared capacity belongs to a database constraint, not UI state.

## Current implementation
Responsive service selection, keyboard-native radios, visible focus, live summary, database schema, SQL migration, Drizzle mapping and seed command. Service data remains static; next step disabled. Live APIs, booking, cancellation and runtime evidence pending.
## Assistance disclosure
ChatGPT generated the starter and proposed design, architecture and plan. Candidate contributions and verification must be documented accurately. No proprietary code or real customer information included.
See docs/STANDARDS.md, docs/REQUIREMENTS.md, docs/DATABASE.md and docs/VERIFICATION.md.
