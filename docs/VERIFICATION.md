# Verification ledger
## G01 foundation
Static inspection: partial unique confirmed-slot index, nonoverlap exclusion constraint and unique idempotency key.
## G01-C quality infrastructure
Implemented Node test runner suites (unit and real PostgreSQL), seed assertions, ESLint, Prettier and a GitHub Actions workflow. Database tests use a dedicated fixora_test database with isolated random schemas and delete only the schema created by that test. SQL-level concurrency, cancellation/rebook and duplicate-key tests do not yet prove API-level retry or authorization behavior.
CI can generate a lockfile artifact on bootstrap but explicitly fails its final lockfile gate until the lockfile is committed. Formatting configuration is supplied; formatting check is not yet a CI gate pending baseline formatting.
Actual runtime results: not yet observed. No tests claimed passed. Browser tests, full API tests and dependency audit remain pending.
