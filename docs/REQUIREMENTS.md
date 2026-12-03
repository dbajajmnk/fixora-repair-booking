# Requirements traceability
| ID | Acceptance condition | Status |
|---|---|---|
| R01 | Two services, INR 299/499, 30 minutes, diagnostic fee only | Live API and UI implemented; D03 CI passed |
| R02 | Availability before contact; six nonoverlapping future slots, three days, IST | Seed and read APIs verified in CI |
| R03 | Server owns price, duration, availability | Read and write APIs verified in CI |
| R04 | Exactly one confirmed booking per slot across services | Database and HTTP concurrency tests passed |
| R05 | Safe retries, changed payload rejected | HTTP retry verification passed |
| R06 | Private unguessable link, no public PII/logging | Private APIs and management page implemented; D05 CI pending |
| R07 | Confirmation and persistence across reload/restart | Private retrieval implemented; restart and full UI verification pending |
| R08 | Future confirmed booking cancellation, no fee, slot released | Cancellation API implemented; D05 CI pending |
| R09 | Loading, validation, empty, conflict, error, confirmation, cancellation | Read and management states implemented; contact/conflict UI pending |
| R10 | Responsive, keyboard, focus, labels, contrast, field errors | Partial, browser checks pending |
| R11 | Three effort sources, one implemented improvement, proposed automation, honest measurements | Partial |
| R12 | Reproducible setup/seed/test, lockfile, README, verification note, recording | Foundation verified; final submission pending |
Excluded: payments, email/SMS delivery, admin, chat, reviews, maps, multiple technicians, recurring calendars, full authentication.
