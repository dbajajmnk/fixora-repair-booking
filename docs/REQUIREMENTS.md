# Requirements traceability
| ID | Acceptance condition | Status |
|---|---|---|
| R01 | Two services, INR 299/499, 30 minutes, diagnostic fee only | Live API and UI implemented; D03 CI passed |
| R02 | Availability before contact; six nonoverlapping future slots, three days, IST | Seed and read APIs verified in CI |
| R03 | Server owns price, duration, availability | Read and write APIs verified in CI |
| R04 | Exactly one confirmed booking per slot across services | Database and HTTP concurrency tests passed |
| R05 | Safe retries, changed payload rejected | HTTP retry verification passed |
| R06 | Private unguessable link, no public PII/logging | Private APIs and browser link reopen verified in D09 CI |
| R07 | Confirmation and persistence across reload/restart | Browser reload and two application restarts verified in D09 CI |
| R08 | Future confirmed booking cancellation, no fee, slot released | Cancellation and rebooking verified in D05 CI |
| R09 | Loading, validation, empty, conflict, error, confirmation, cancellation | Happy path, validation, conflict, lost response, confirmation and cancellation passed D09 browser suite; expanded read-error/loading/empty browser scenarios added; latest verification pending |
| R10 | Responsive, keyboard, focus, labels, contrast, field errors | Six service viewport widths and five axe scans passed; manual accessibility review pending |
| R11 | Three effort sources, one implemented improvement, proposed automation, honest measurements | Design rationale and retained input verified; time savings not measured |
| R12 | Reproducible setup/seed/test, lockfile, README, verification note, recording | Foundation verified; final submission pending |
Excluded: payments, email/SMS delivery, admin, chat, reviews, maps, multiple technicians, recurring calendars, full authentication.

D09 adds browser and restart checks for R06–R10; implementation is not acceptance until results are observed. R11 design rationale documented in DESIGN.md; zero contact fields re-entered in observed conflict test; time savings remain hypotheses. R12 recording and final release pending.

Scope clarification: collecting email is required; email/SMS delivery, verification/OTP and notification integrations are not implemented. Proposed staff preparation list is explanation only. Employer scoring weights: UX 20%, visual excellence 25%, backend 20%, critical thinking 15%, code 10%, testing 10%. No internal coverage/Lighthouse threshold is an employer requirement.
