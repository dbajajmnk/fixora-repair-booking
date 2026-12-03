# Requirements traceability
| ID | Acceptance condition | Status |
|---|---|---|
| R01 | Two services, INR 299/499, 30 minutes, diagnostic fee only | Live API and UI implemented; D03 CI passed |
| R02 | Availability before contact; six nonoverlapping future slots, three days, IST | Seed and read APIs verified in CI |
| R03 | Server owns price, duration, availability | Read and write APIs verified in CI |
| R04 | Exactly one confirmed booking per slot across services | Database and HTTP concurrency tests passed |
| R05 | Safe retries, changed payload rejected | HTTP retry verification passed |
| R06 | Private unguessable link, no public PII/logging | Private APIs verified in D05 CI; browser flow pending |
| R07 | Confirmation and persistence across reload/restart | Confirmation navigation and private retrieval implemented; restart/browser verification pending |
| R08 | Future confirmed booking cancellation, no fee, slot released | Cancellation and rebooking verified in D05 CI |
| R09 | Loading, validation, empty, conflict, error, confirmation, cancellation | Full journey states implemented; browser verification pending |
| R10 | Responsive, keyboard, focus, labels, contrast, field errors | Partial, browser checks pending |
| R11 | Three effort sources, one implemented improvement, proposed automation, honest measurements | Partial |
| R12 | Reproducible setup/seed/test, lockfile, README, verification note, recording | Foundation verified; final submission pending |
Excluded: payments, email/SMS delivery, admin, chat, reviews, maps, multiple technicians, recurring calendars, full authentication.

D09 adds browser and restart checks for R06–R10; implementation is not acceptance until results are observed. R11 design rationale documented in DESIGN.md; actual effort counts and candidate review pending. R12 recording and final release pending.
