# Assignment requirements and traceability

Source: original four-page full-stack developer assignment, *Make booking a repair feel effortless*. This matrix paraphrases the requirements; it does not reproduce or distribute the assignment PDF.

**Evidence baseline:** [personal repository CI run 47535673361](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361), 5 December 2026, application commit `454ee22dc9f084525e903535044328a1dd496259`. See [verification](VERIFICATION.md) for test evidence and manual limitations.

Status meanings: **Automated** = relevant executed automated evidence; **Reviewed** = source or documentation review; **Candidate-confirmed** = candidate reported local behaviour; **Partial** = implemented with outstanding manual/security checks; **Pending** = submission deliverable not yet confirmed. These statuses are not employer certification or a numerical grade.

| ID | Requirement | PDF page | Implementation | Verification |
| --- | --- | --- | --- | --- |
| R01 | Two clearly explained services; phone ₹299, laptop ₹499, 30 minutes, diagnostic fee only | 1–2 | Service catalogue and server-derived fee/duration snapshots | Automated seed/API; reviewed copy |
| R02 | Show availability before asking for name/email | 1–2 | Three-step customer journey | Automated browser flow |
| R03 | One technician, six initial non-overlapping future slots over three days, shop timezone | 2 | Shared slot model, seed, exclusion constraint, IST formatting | Automated seed and database tests; timezone implementation reviewed |
| R04 | Only future available appointments; server controls fees, duration and availability | 2 | Server validation and transactional checks | Automated HTTP verification |
| R05 | Exactly one winner for competing requests; useful recovery retaining unrelated input | 2 | Advisory/row locking, unique index, retained form state | Automated HTTP/browser; candidate confirmed manual competing-customer scenario |
| R06 | No duplicates on retry or double-click; explain semantics | 2 | Request key, request hash, in-flight guard and explicit recovery | Automated sequential/concurrent retries and lost-response replay; browser double-click manual check unconfirmed |
| R07 | Unguessable private link, no ID-only authorization; disclose possession limitation | 2 | Random token, digest lookup, bearer validation | Automated private API and token tests; architecture reviewed |
| R08 | Clear confirmation, reopen/reload and persisted state | 1, 3 | Private confirmation and PostgreSQL-backed retrieval | Automated browser and application-restart tests |
| R09 | Free future cancellation, updated status and released slot | 1–2 | Transactional cancellation preserving history | Automated private API/database/browser tests |
| R10 | Polished phone/desktop layouts and meaningful loading, empty, validation, error, conflict and final states | 1–2, 4 | Responsive CSS and state-specific interactions | Partial: automated layout and state checks; latest complete visual artifact review unconfirmed |
| R11 | Keyboard operation, visible focus, labels, contrast, linked errors and reduced motion | 2 | Native controls, shared focus, semantics and media queries | Partial: automated focus and axe; manual zoom, screen reader, real mobile keyboard and contrast review unconfirmed |
| R12 | Meaningful effort reduction, three friction sources, lightweight automation proposal and honest measures | 2 | Summary, retained fields, private management; proposed preparation list | Reviewed design; automated zero contact-field re-entry |
| R13 | Persistent database, server validation, deliberate errors, protect secrets/customer data | 3 | SQL constraints, private authorization, explicit responses and safe errors | Partial: API/source review and persistence tests; full historical content and logging review unconfirmed |
| R14 | Automated critical invariant and additional failure/recovery coverage; distinguish manual work | 3 | Unit, DB, HTTP, browser and restart checks | Automated; manual limits documented |
| R15 | Explain data model, API boundaries, concurrency and private access | 3 | [Architecture](ARCHITECTURE.md) | Reviewed |
| R16 | Source, lockfile, secret-free example environment and reproducible setup/seed/run/test commands | 3 | [README](../README.md), tracked configuration and CI | Automated CI; candidate confirmed local execution |
| R17 | Concise README: assumptions, three decisions, architecture, limitations, assistance and proposals | 3 | [README](../README.md) | Reviewed |
| R18 | Short phone-width happy path, error/recovery path and persisted-state recording | 3 | [Demo guide](DEMO-GUIDE.md) | Pending recording confirmation |
| R19 | Verification note for simultaneous requests and retried submission | 3 | [Verification](VERIFICATION.md) with actual run and script evidence | Automated; reviewed |
| R20 | Fictional data, disclose material AI assistance, no proprietary code | 2–3 | Fictional CI fixtures and candidate contribution disclosure | Reviewed; recording privacy and historical scan still require confirmation |

## Scope boundaries

No payments, email/SMS delivery, administration, chat, reviews, maps, multiple technicians, recurring calendars or full authentication are implemented. Collecting an email address for the booking is required; sending email is excluded. No deployment, paid infrastructure or additional dashboard is necessary. A staff preparation list is a proposal, not an implemented feature.

Assumptions: one technician, fixed diagnosis duration, live availability without reservation, six first-setup appointments at 10:00 and 14:00 IST over the next three calendar dates. The seed does not replenish old data. Private access is based on possession of the link.

## Assessment emphasis

| Official category | Weight |
| --- | ---: |
| Customer UX | 20% |
| Visual excellence and delight | 25% |
| Backend and data integrity | 20% |
| Critical thinking | 15% |
| Code and architecture | 10% |
| Testing and verification | 10% |

Customer UX and visual excellence together account for 45%. No invented official score, Lighthouse threshold or coverage target is asserted. Final subjective quality is for the evaluator to assess.
