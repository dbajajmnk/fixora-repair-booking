# Requirements traceability
| ID | Acceptance condition | Status |
|---|---|---|
| R01 | Two services, INR 299/499, 30 minutes, diagnostic fee only | Live API and UI implemented; CI pending |
| R02 | Availability before contact; six nonoverlapping future slots, three days, IST | Seed verified; live API/UI implemented; CI pending |
| R03 | Server owns price, duration, availability | Read API implemented; write pending |
| R04 | Exactly one confirmed booking per slot across services | Database test passed; API pending |
| R05 | Safe retries, changed payload rejected | Unique storage constraint verified; API pending |
| R06 | Private unguessable link, no public PII/logging | Public DTOs implemented; private access pending |
| R07 | Confirmation and persistence across reload/restart | Pending |
| R08 | Future confirmed booking cancellation, no fee, slot released | Database test passed; API pending |
| R09 | Loading, validation, empty, conflict, error, confirmation, cancellation | Read states implemented; write states pending |
| R10 | Responsive, keyboard, focus, labels, contrast, field errors | Partial, browser checks pending |
| R11 | Three effort sources, one implemented improvement, proposed automation, honest measurements | Partial |
| R12 | Reproducible setup/seed/test, lockfile, README, verification note, recording | Foundation verified; final submission pending |
Excluded: payments, email/SMS delivery, admin, chat, reviews, maps, multiple technicians, recurring calendars, full authentication.
