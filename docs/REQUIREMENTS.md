# Requirements traceability
| ID | Acceptance condition | Status |
|---|---|---|
| R01 | Two services, INR 299/499, 30 minutes, diagnostic fee only | Static fixture and seed source |
| R02 | Availability before contact; six nonoverlapping future slots, three days, IST | Seed source only |
| R03 | Server owns price, duration, availability | Pending |
| R04 | Exactly one confirmed booking per slot across services | Constraint source; test pending |
| R05 | Safe retries, changed payload rejected | Storage only |
| R06 | Private unguessable link, no public PII/logging | Storage only |
| R07 | Confirmation and persistence across reload/restart | Pending |
| R08 | Future confirmed booking cancellation, no fee, slot released | Schema only |
| R09 | Loading, validation, empty, conflict, error, confirmation, cancellation | Pending |
| R10 | Responsive, keyboard, focus, labels, contrast, field errors | Partial, unverified |
| R11 | Three effort sources, one implemented improvement, proposed automation, honest measurements | Partial |
| R12 | Reproducible setup/seed/test, lockfile, README, verification note, recording | Partial |
Excluded: payments, email/SMS delivery, admin, chat, reviews, maps, multiple technicians, recurring calendars, full authentication.
