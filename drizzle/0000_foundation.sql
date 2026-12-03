CREATE TABLE services (
 id text PRIMARY KEY, name text NOT NULL, description text NOT NULL,
 price_paise integer NOT NULL CHECK (price_paise > 0),
 duration_minutes integer NOT NULL CHECK (duration_minutes = 30)
);
CREATE TABLE appointment_slots (
 id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 starts_at timestamptz NOT NULL UNIQUE, ends_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT slot_duration CHECK (ends_at = starts_at + interval '30 minutes'),
 CONSTRAINT slot_no_overlap EXCLUDE USING gist (tstzrange(starts_at, ends_at, '[)') WITH &&)
);
CREATE TABLE bookings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 service_id text NOT NULL REFERENCES services(id),
 slot_id integer NOT NULL REFERENCES appointment_slots(id),
 customer_name text NOT NULL CHECK (length(trim(customer_name)) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
 price_paise integer NOT NULL CHECK (price_paise > 0),
 duration_minutes integer NOT NULL CHECK (duration_minutes = 30),
 status text NOT NULL DEFAULT 'CONFIRMED' CHECK (status IN ('CONFIRMED','CANCELLED')),
 private_token_digest text NOT NULL UNIQUE,
 private_token_ciphertext text NOT NULL,
 idempotency_key text NOT NULL UNIQUE,
 request_hash text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), cancelled_at timestamptz,
 CONSTRAINT booking_cancel_state CHECK ((status = 'CANCELLED') = (cancelled_at IS NOT NULL))
);
CREATE UNIQUE INDEX uq_confirmed_slot ON bookings(slot_id) WHERE status = 'CONFIRMED';
