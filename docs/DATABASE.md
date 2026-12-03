# Database design

SQL migrations are authoritative; Drizzle maps tables for typed queries. Migration uses a transaction, advisory lock and checksum. Seed uses the same lock; inserts two slots daily at 10:00 and 14:00 IST on the next three dates only if the slot table is empty. Existing history is retained; expired slots are not automatically replenished.

| Entity | Purpose |
|---|---|
| services | Fixed diagnostic fee in paise and duration |
| appointment_slots | Shared technician's start/end timestamps |
| bookings | Customer fields, status, price/duration snapshot, slot/service relations, request key/hash, token digest/ciphertext |
| fixora_migrations | Applied migration names and checksums |

GiST exclusion prevents slot overlaps; a partial unique index limits confirmed bookings to one per slot. Cancelled history remains. Unique idempotency key plus request hash protects replay; SHA-256 digest and AES-GCM encrypted token protect private access/replay. Transaction locks serialize competing writes. Cancellation retains history while releasing capacity. See BOOKING-ENGINE.md.

Database, HTTP concurrency and two application restart checks passed in run 47082813775. No database volume restart claim; application process restart was tested. The persistent Docker volume is configured for local data retention.
