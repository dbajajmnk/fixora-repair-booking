# Architecture

Fixora is a modular full-stack application, not a microservice system. Next.js provides the UI and server route handlers; PostgreSQL is the persistent source of truth. The design prioritizes correctness of one shared appointment resource and a short account-free customer journey.

## 1. System boundaries

```mermaid
flowchart TD
    Browser[React browser UI] -->|JSON over HTTP| Routes[Next.js Node.js route handlers]
    Routes --> Validation[Input validation and credential checks]
    Validation --> Availability[Service and slot reads]
    Validation --> Booking[Booking and retry service]
    Validation --> Management[Private read and cancellation service]
    Availability --> DB[(PostgreSQL)]
    Booking --> DB
    Management --> DB
    Booking --> Crypto[Token digest and authenticated encryption]
```

| Layer | Location | Responsibility |
| --- | --- | --- |
| Journey and management UI | `src/app/page.tsx`, `src/app/booking/` | Customer flow, state, feedback and recovery |
| Shared UI and domain helpers | `src/components/`, `src/lib/` | Header/progress, validation, formatting, retry storage and private links |
| HTTP boundary | `src/app/api/`, `src/server/http/` | Parse requests, validate origin, authorize access, return safe responses |
| Domain services | `src/server/services/` | Read availability, create/replay booking, cancel or retrieve private booking |
| Persistence | `src/server/db/`, `drizzle/` | Database pool, typed mappings and authoritative SQL migration |
| Security | `src/server/security/booking-token.ts` | Random credential, digest and authenticated encryption |

Shared contact validation avoids duplicated rules, but the server independently validates every request. The database pool is initialized lazily so a production build does not require live database configuration.

## 2. Data model

```mermaid
erDiagram
    services ||--o{ bookings : selected_for
    appointment_slots ||--o{ bookings : history
    services {
        text id PK
        text name
        int price_paise
        int duration_minutes
    }
    appointment_slots {
        int id PK
        timestamptz starts_at
        timestamptz ends_at
    }
    bookings {
        uuid id PK
        text service_id FK
        int slot_id FK
        text status
        text customer_name
        text email
        int price_paise
        int duration_minutes
        text idempotency_key UK
        text request_hash
        text private_token_digest UK
        text private_token_ciphertext
        timestamptz cancelled_at
    }
```

This diagram shows the principal domain fields, not every physical column. `fixora_migrations` separately records applied migration names and checksums.

- Monetary values are integer paise. A booking stores a price and duration snapshot from the service catalogue.
- Slots hold actual timestamps; the UI formats them in `Asia/Kolkata`. Both service types use the same slots.
- A PostgreSQL exclusion constraint prevents overlapping slots. A partial unique index (`uq_confirmed_slot`) permits at most one `CONFIRMED` booking per slot while retaining cancelled history.
- The idempotency key is unique; the request hash detects changed payloads. The token digest supports private access lookup.
- Migration and seed use a transaction/advisory lock. On first setup, seed inserts six appointments over the next three dates if the slot table is empty. It does not delete history or replenish expired slots.

## 3. Booking transaction and concurrency

Creation acquires a transaction-scoped advisory lock on a hash of the request key, checks for a matching existing booking, then locks the chosen appointment row. A fresh SQL statement checks the current time and occupancy before inserting with server-derived price and duration. The partial unique index protects the invariant even if a writer bypasses the locking protocol. Commit/rollback releases transaction locks.

```mermaid
sequenceDiagram
    participant A as Customer A (phone)
    participant B as Customer B (laptop)
    participant API as Booking service
    participant DB as PostgreSQL
    par Competing requests
        A->>API: POST same slot, key A
    and Customer B request
        B->>API: POST same slot, key B
    end
    API->>DB: A locks slot and checks availability
    API->>DB: B waits for slot lock
    API->>DB: A inserts confirmed booking and commits
    API-->>A: 201 Created
    DB-->>API: B obtains lock, slot now occupied
    API-->>B: 409 SLOT_UNAVAILABLE
    Note over A,B: Either customer may win. Exactly one succeeds.
```

Cancellation finds the immutable slot ID and locks the slot before the booking. A future confirmed booking becomes `CANCELLED` and releases capacity in the same transaction. Repeat cancellation returns the existing cancelled state; the historical record and request key remain.

## 4. Retry semantics

| Situation | Result |
| --- | --- |
| New valid request and free future slot | `201`, new receipt, `replayed: false` |
| Same key and normalized payload | `200`, original booking/private credential and current status, `replayed: true` |
| Same key, different normalized payload | `409 IDEMPOTENCY_CONFLICT` |
| Competing different key for an occupied slot | `409 SLOT_UNAVAILABLE` |
| Response lost or outcome uncertain | Explicit retry with original key and unchanged payload |
| Confirmed slot conflict; customer selects another | New submission with a new key |

The client uses an in-flight guard and disables submission while processing. It saves an unresolved request in same-tab session storage before sending and restores an explicit retry option after reload. It does not automatically submit on reload. A closed tab, unavailable storage or cleared storage may limit recovery. A cancelled receipt can be replayed with its original key; it is not recreated.

## 5. HTTP API contracts

All paths are relative to the application origin. Public reads expose no customer contact fields. API responses avoid caching booking and availability data.

| Method and path | Request | Successful response |
| --- | --- | --- |
| `GET /api/services` | None | `200`, `{ services: [...] }` |
| `GET /api/slots` | None | `200`, `{ slots: [...], timezone: "Asia/Kolkata" }` |
| `POST /api/bookings` | JSON body and `Idempotency-Key` header | `201` new or `200` replay, `{ booking, replayed }` |
| `GET /api/bookings/private` | `Authorization: Bearer TOKEN` | `200`, private booking details |
| `POST /api/bookings/cancel` | `Authorization: Bearer TOKEN` | `200`, updated private booking details |

Service objects contain `id`, `name`, `description`, `pricePaise`, `durationMinutes`. Slot objects contain `id`, `startsAt`, `endsAt` (ISO UTC timestamps). Availability excludes past and confirmed appointments.

Example fictional create-booking body; use an actual available slot ID and a freshly generated UUID v4 header value:

```json
{
  "serviceId": "phone",
  "slotId": 1,
  "name": "Demo Customer",
  "email": "demo@example.test"
}
```

A creation receipt contains the booking ID, service/slot IDs, status, price, duration, appointment timestamps and private token. Private management responses provide authorized contact details, service name, cancellation timestamp and `canCancel`, without echoing the private token, digest or ciphertext.

| Status | Meaning |
| --- | --- |
| `400` | Invalid booking input or request key; field errors where applicable |
| `403` | Rejected cross-origin mutation |
| `404` | Missing, malformed or unknown private credential; identical not-found response |
| `409` | Unavailable service/slot, incompatible retry payload or closed cancellation window |
| `413` | Booking request body exceeds 8 KiB |
| `415` | Unsupported booking request media type |
| `503` | Unexpected service/database failure; generic client-facing error |

## 6. Private-link security

The server generates a 32-byte cryptographically random token, encoded as a 43-character canonical base64url string. `/booking#TOKEN` uses a URL fragment so the credential is not included in ordinary HTTP request URLs or referrers. The browser reads the fragment and sends the credential in an authorization header. Server access checks the SHA-256 digest. AES-256-GCM authenticated ciphertext allows the original token to be returned on an authorized same-payload retry.

`BOOKING_TOKEN_KEY` must be a unique, stable 32-byte key represented as 64 hexadecimal characters. Losing or changing it prevents decrypting prior retry credentials; digest-based retrieval does not require that decryption. Treat both the private link and the request key as confidential. A booking ID alone is insufficient for access. Anyone possessing a valid link can view its booking and cancel an eligible future visit. Browser history and clipboard may retain the link.

The implementation uses explicit response projections, parameterized SQL, generic error messages, private/no-store responses and no-referrer policy for private management. Direct-host origin checks do not blindly trust forwarded headers. Real production deployment would need HTTPS, trusted proxy configuration, rate limiting, credential lifecycle/revocation and careful database/application log configuration. The assessment is not a penetration test or production security certification.

## 7. Engineering trade-offs

| Decision | Rationale |
| --- | --- |
| Integrated Next.js routes | Reproducible small application without distributed deployment overhead |
| PostgreSQL and SQL constraints | Reliable shared-slot invariant and persistent history |
| SQL migrations plus Drizzle mappings and pg transactions | Explicit control over locking and constraints without a second migration authority |
| Native form controls and shared CSS | Accessible interaction fundamentals without a UI framework or speculative design system |
| Private links instead of accounts | Reduces booking effort while accepting possession-based access limitations |

See [verification](VERIFICATION.md) for actual concurrency, retry and persistence test results.
