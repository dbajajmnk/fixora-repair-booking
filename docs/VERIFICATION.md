# Verification ledger
## Accepted foundation
Commit 6c3a4b177327be0c113aef5819bbc259ef20bf22: CI runs 47060933429 and 47060924368 passed. Prior inspected run 47058769454 passed lint, typecheck, two unit and two PostgreSQL tests, repeat migrations and seed, production build; only missing tracked lockfile failed. Candidate generated and committed lockfile locally and confirmed startup and clean incognito hydration. PR #2 merged into dev.
## D03
Live public service and availability routes, client states, IST formatting and HTTP verification script implemented. CI execution pending at authoring time. No booking submission or token authorization yet. Browser verification of D03 and formatting baseline remain pending.
