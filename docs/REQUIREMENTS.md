# Assignment traceability

Evidence baseline: [verified application CI](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47124394632) at `6e37bbdb0d13d416578dbe16549e3980965ac897`. See [verification note](ACCEPTANCE.md).

| ID | Actual acceptance requirement | Implementation / evidence |
|---|---|---|
| R01 | Two explained services, ₹299/₹499, 30 min, fixed diagnostic fee | Service cards and server price snapshots; live API/browser tests |
| R02 | Availability before name/email | Three-step journey; browser tests |
| R03 | One shared technician; six non-overlapping slots across next three days; IST | Seed, exclusion constraint, shared slot index; seed/database tests |
| R04 | Future available slots; server owns fee, duration, availability | Transaction and live API tests |
| R05 | Exactly one winner, useful conflict recovery retaining unrelated input | Live API and two-context browser tests |
| R06 | Retried/double-clicked submission creates no duplicate | Key serialization, same-key replay and lost-response browser recovery |
| R07 | Unguessable private link, possession limitation | Random credential, digest lookup, bearer authorization; private API/browser tests |
| R08 | Clear confirmation, reload/reopen and persistence | Browser and application restart tests |
| R09 | Free future cancellation and release of capacity | Cancel transaction, preserved history, API/browser rebooking |
| R10 | Responsive polished UX, meaningful loading/empty/validation/conflict/error states | Browser tests and actual earlier screenshot review; final manual acceptance pending |
| R11 | Keyboard operation, visible focus, labels, contrast, associated errors, reduced motion | Native controls, browser assertions and axe; manual zoom/screen reader/real keyboard pending |
| R12 | Three effort sources, implemented improvement, lightweight automation proposal and honest measurement | DESIGN.md; zero contact-field re-entry observed; staff preparation list proposed only |
| R13 | Persistent database, server validation, safe errors and private details | SQL constraints, explicit DTOs, validation, API tests, source review |
| R14 | Automated invariant and meaningful recovery coverage; manual limits | ACCEPTANCE.md and CI |
| R15 | Data model, API boundaries, concurrency, private access explained | README, DATABASE.md, API.md, BOOKING-ENGINE.md |
| R16 | Source, lockfile, secret-free environment example and reproducible commands | Repository and CI; final fresh local clone not independently observed |
| R17 | Concise README: assumptions, three decisions, architecture, limits, assistance, proposed improvements | README |
| R18 | Short phone-width happy path, error/recovery and persisted-state recording | Pending candidate recording |
| R19 | Verification note for simultaneous requests and retry | ACCEPTANCE.md |
| R20 | Fictional data, AI disclosure, no proprietary code | README and fictional CI fixtures; candidate must ensure recording uses fictional data only |

Excluded implementation: payments, email/SMS delivery, admin, chat, reviews, maps, multiple technicians, recurring calendars, full authentication. No deployment or paid infrastructure required. Collecting email is required, notification delivery is excluded. No internal Lighthouse or coverage target is an employer requirement. Scoring weights: UX 20%, visual excellence 25%, backend 20%, critical thinking 15%, code 10%, testing 10%.
