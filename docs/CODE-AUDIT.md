# Final targeted code review
Reviewed source at ab904f90d56289bbda706f1b84ef4a71b677d3e4 and made targeted corrections. This is a source review, not a penetration test or formal certification.

| Area | Finding / decision |
|---|---|
| DRY | Contact validation duplicated across browser/server; extracted one pure helper, server still validates independently at its boundary |
| SRP | Routes validate and delegate; transaction services enforce invariants; UI orchestration kept intact to avoid unnecessary rewrite |
| Data minimization | Booking replay/insert previously selected all booking columns; explicit projections now omit name/email/digest/idempotency key from returned rows |
| Connection lifecycle | Compute request hash before acquiring pool client; transaction release remains in finally |
| Concurrency | Request-key advisory lock plus slot lock and partial unique index; cancellation uses slot-first order; keep existing tested transaction design |
| Private access | 256-bit random token, digest lookup, authenticated encryption for replay, generic invalid credential response; no public customer DTO |
| Origin | Direct-host origin guard; no arbitrary forwarded header trust; deployment behind reverse proxy requires review |
| Recovery | Same-key replay, in-flight guard, abort stale reads, session storage for unresolved requests; closed tab or blocked storage limits recovery |
| Scope | No payment, email/SMS, dashboard, account or infrastructure additions |
| Dependency hygiene | Locked npm install and full/production audit in CI; latest result must be verified rather than inferred |
| Residual risks | No rate limiting, token revocation, production monitoring or real outage chaos testing; local demo only. Manual visual/keyboard/zoom and recording remain separate |

KISS/YAGNI: no generic repository layer, DI container, state-management library or service split added. Further refactoring only for a demonstrated defect. New tests and changes require fresh CI acceptance.
