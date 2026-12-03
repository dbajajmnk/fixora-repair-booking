# Verification summary

## Observed evidence (2026-12-03)
- Baseline commit 69f687fd231efe4a2e0b8622d1160d1e50466a0b: [run 47082813775](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47082813775) and [run 47082804486](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47082804486) both passed; PR #16 merged.
- Mobile candidate 444fdcabd85ca5a77059ed85a34a45d9c3955b90: [run 47086944754](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47086944754) passed. Second run was in progress at authoring; final commit must be checked separately.
- 15/15 unit tests; 2/2 database integration tests; lint, typecheck, production build, strict npm ci, full/production audits (zero reported findings).
- Actual Chromium journey: service keyboard selection, required fields, confirmation, private link reload/reopen, cancellation, two competing browser contexts, retained contact fields and replay after a lost committed response. HTTP tests additionally establish exactly one winner, server-authoritative fees, same-key concurrent replay, changed payload rejection, private credential rejection, repeated cancellation and slot rebooking.
- Two application process restarts preserve booking then cancelled state.
- Six service viewport widths (320,375,390,768,1024,1440px), five axe scans (service, appointment, details, confirmation, cancelled). Mobile primary action checked within 390px viewport in three stages.
- Windows candidate confirmed Docker healthy, port correction, migration/seed, build and dev startup. Do not conflate with manual acceptance of every browser state.

## Measured sample
Run 47086944754: production Next.js, CI Chromium, loopback, one navigation and confirmation sample.
| Metric | Observed |
|---|---:|
| Navigation response start | 4 ms |
| DOM content loaded | 9 ms |
| Load event end | 22 ms |
| Navigation transfer size | 300 bytes |
| Confirmation action to heading visible | 103 ms |

The navigation sample may reflect cache reuse; it is not a cold-load benchmark or total asset size. No Lighthouse, LCP, CLS, INP or field performance claim.

## Effort evidence
Conflict test observes both name and email unchanged after reselecting a slot: 0 contact fields re-entered in that scenario. Without retention, two fields would need re-entry (counterfactual, not a measured baseline). No observed time savings, conversion rate or staff-hours claim. Proposed staff preparation list remains unimplemented; it is an idea, not an extra dashboard or notification system.

## Remaining release checks
Review final-commit CI, actual latest screenshots, manual narrow-screen keyboard/zoom and screen-reader behavior, candidate demonstration and contribution disclosure. Automated axe does not establish full WCAG compliance. No guarantee against undiscovered vulnerabilities.

## Recent verified changes
- [UI consistency run 47101992135](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47101992135) and [47101985908](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47101985908) passed; PR #30 merged.
- [Copy feedback run 47106579751](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47106579751) and [47106568750](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47106568750) passed; candidate independently confirmed revised copy feedback locally.
- Expanded browser suite introduces controlled service/slot/private read failures, empty responses, loading states, retry and recovery with desktop/mobile screenshots and axe scans. These are simulated UI failure conditions; real database failure behavior is not inferred from them. New runs pending.

## F03 visual evidence
Both code-quality runs [47123465344](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47123465344) and [47123452312](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47123452312) passed. Detailed first-run logs: 16/16 unit, 2/2 database, public/private recovery, browser regression, build, lint, typecheck, restart, zero reported full/production npm audit vulnerabilities. Downloaded [browser artifact](https://github.com/techlambda-services/fixora-repair-booking/actions/runs/47123465344/artifacts/15731951908), reviewed contact sheets covering all 40 PNG screenshots. Observed cramped tablet service cards and visible rectangular outlines on programmatically focused static headings. Adjusted tablet card layout and static heading focus decoration; interactive focus unchanged. Added short viewport scroll-to-reveal checks for fields above the fixed dock; this is not real device virtual keyboard testing. Fresh CI pending. Manual screen reader, zoom, real phone and recording remain pending.
