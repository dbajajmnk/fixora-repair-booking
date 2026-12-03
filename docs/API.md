# Public read APIs
GET /api/services returns { services: [{ id, name, description, pricePaise, durationMinutes }] }.
GET /api/slots returns { slots: [{ id, startsAt, endsAt }], timezone: "Asia/Kolkata" }. Timestamps are ISO UTC; clients format in the shop timezone. Availability is shared across services and excludes past and confirmed slots. Cancelled history does not occupy a slot.
Both endpoints use Cache-Control: no-store, and return HTTP 503 with a generic error when the database cannot be queried. No customer fields or private tokens are returned. Availability is a snapshot, not a reservation; booking must revalidate atomically in the next delivery.
