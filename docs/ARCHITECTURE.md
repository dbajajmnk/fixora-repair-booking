# Architecture, API and data integrity

Next.js App Router renders the React customer journey and exposes Node.js route handlers. Shared pure contact validation is used at both boundaries; the server independently validates every request. SQL migrations are authoritative; Drizzle maps tables for typed reads, and parameterized pg queries implement booking transactions. No generic repository layer, state-management library or DI container is needed.

## Data model
SQL migrations are authoritative; Drizzle maps tables for typed queries. Migration uses a transaction, advisory lock and checksum. Seed uses the same lock; inserts two slots daily at 10:00 and 14:00 IST on the next three dates only if the slot table is empty. Existing history is retained; expired slots are not automatically replenished.

| Entity | Purpose |
|---|---|
| services | Fixed diagnostic fee in paise and duration |
| appointment_slots | Shared technician's start/end timestamps |
| bookings | Customer fields, status, price/duration snapshot, slot/service relations, request key/hash, token digest/ciphertext |
| fixora_migrations | Applied migration names and checksums |

GiST exclusion prevents slot overlaps; a partial unique index limits confirmed bookings to one per slot. Cancelled history remains. Unique idempotency key plus request hash protects replay; SHA-256 digest and AES-GCM encrypted token protect private access/replay. Transaction locks serialize competing writes. Cancellation retains history while releasing capacity.

The persistent Docker volume is configured for local retention; application restart evidence is in [VERIFICATION.md](VERIFICATION.md).

## Transaction and credential design
The database is authoritative for service fees and duration. The transaction serializes same-key requests with a transaction-scoped advisory lock, then locks the shared appointment row. A fresh statement checks that the slot is future and not confirmed, and inserts only if available. PostgreSQL partial uniqueness is the final defense even against a writer bypassing the locking protocol. All locks release on commit/rollback. Same key plus normalized payload returns the original booking and private credential, including current status; it never creates a new booking. Different payload returns conflict. A cancelled booking remains tied to its original key.
Token digest and authenticated encrypted token are stored, not raw token. A persistent 32-byte encryption key is required. Request keys must also be random and confidential because a matching replay can recover the token. Private access verifies SHA-256 digest of bearer token; cancellation locks the slot and booking in a transaction and preserves historical records. No payment, notification or account system.

## API contracts
### Public read APIs
GET /api/services returns { services: [{ id, name, description, pricePaise, durationMinutes }] }.
GET /api/slots returns { slots: [{ id, startsAt, endsAt }], timezone: "Asia/Kolkata" }. Timestamps are ISO UTC; clients format in the shop timezone. Availability is shared across services and excludes past and confirmed slots. Cancelled history does not occupy a slot.
Both endpoints use Cache-Control: no-store, and return HTTP 503 with a generic error when the database cannot be queried. No customer fields or private tokens are returned. Availability is a snapshot, not a reservation; booking creation revalidates atomically.

### Create booking
POST /api/bookings with JSON {serviceId,slotId,name,email} and Idempotency-Key UUID v4 header. Client-supplied price and duration fields are ignored. Returns 201 {booking,replayed:false}; identical normalized retry returns 200 {booking,replayed:true} with the same private token and current status. Changed payload with same key returns 409 IDEMPOTENCY_CONFLICT. Unavailable or past slot returns 409 SLOT_UNAVAILABLE. Invalid input returns 400 with field errors; unsupported media type 415, body over 8 KiB 413, cross-origin request 403, unexpected failure 503. Retry uncertain failures with the same key and unchanged payload. A rejected conflict does not create a booking; select another slot and generate a new key. Never log or share request keys or private tokens.
Transaction locks a hash of the request key then the selected slot; a fresh SQL statement checks time and occupancy, with the partial unique index as final defense. Private token is server-generated with 256 bits of entropy; SHA-256 digest supports future access lookup and AES-256-GCM ciphertext permits exact replay. Keep BOOKING_TOKEN_KEY stable and secret across restarts; loss prevents token replay. Treat both request key and private token as bearer secrets. Private retrieval and cancellation are described below.

### Private booking management
GET /api/bookings/private and POST /api/bookings/cancel require Authorization: Bearer <43-character base64url token>. Missing, malformed or unknown credentials all return identical 404; a booking ID alone is not authorization. Private responses contain customer details only after credential validation, use private, no-store and no-referrer, and never echo the credential or internal digests. Cancellation locks the shared slot then booking, atomically changes a future confirmed booking to CANCELLED and releases capacity. Repeat cancellation returns 200 with unchanged cancellation timestamp; past confirmed appointments return 409 CANCELLATION_CLOSED. Cross-origin cancellation is rejected. A private link uses /booking#TOKEN so the credential is absent from HTTP URLs, ordinary access logs and referrers. The browser sends it in the Authorization header. Anyone possessing the link has access; no account or revocation mechanism is included. Avoid logging authorization headers. HTTPS is required for nonlocal deployment. Browser history and clipboard may retain the link.

## Maintainability and limits
Explicit booking SQL projections avoid returning unnecessary customer fields; request hashing precedes connection acquisition. Routes delegate to cohesive transaction services. Direct-host origin validation does not trust arbitrary forwarded headers. Rate limiting, token revocation, production monitoring and trusted reverse-proxy deployment are outside the local demo. The source review is not a penetration test.
