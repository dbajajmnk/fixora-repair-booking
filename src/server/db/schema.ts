import { pgTable, text, integer, timestamp, uuid, uniqueIndex, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
const instant = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });
export const services = pgTable('services', {
  id: text('id').primaryKey(), name: text('name').notNull(), description: text('description').notNull(),
  pricePaise: integer('price_paise').notNull(), durationMinutes: integer('duration_minutes').notNull(),
}, t => [check('services_price_paise_check', sql`${t.pricePaise} > 0`), check('services_duration_minutes_check', sql`${t.durationMinutes} = 30`)]);
export const appointmentSlots = pgTable('appointment_slots', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(), startsAt: instant('starts_at').notNull().unique(),
  endsAt: instant('ends_at').notNull(), createdAt: instant('created_at').defaultNow().notNull(),
}, t => [check('slot_duration', sql`${t.endsAt} = ${t.startsAt} + interval '30 minutes'`)]);
// The SQL migration also enforces the GiST exclusion constraint (no overlapping slots).
export const bookings = pgTable('bookings', {
  id: uuid('id').defaultRandom().primaryKey(), serviceId: text('service_id').notNull().references(() => services.id),
  slotId: integer('slot_id').notNull().references(() => appointmentSlots.id),
  customerName: text('customer_name').notNull(), email: text('email').notNull(),
  pricePaise: integer('price_paise').notNull(), durationMinutes: integer('duration_minutes').notNull(),
  status: text('status', { enum: ['CONFIRMED','CANCELLED'] }).default('CONFIRMED').notNull(),
  privateTokenDigest: text('private_token_digest').notNull().unique(), privateTokenCiphertext: text('private_token_ciphertext').notNull(),
  idempotencyKey: text('idempotency_key').notNull().unique(), requestHash: text('request_hash').notNull(),
  createdAt: instant('created_at').defaultNow().notNull(), cancelledAt: instant('cancelled_at'),
}, t => [uniqueIndex('uq_confirmed_slot').on(t.slotId).where(sql`${t.status} = 'CONFIRMED'`),
  check('booking_cancel_state', sql`(${t.status} = 'CANCELLED') = (${t.cancelledAt} IS NOT NULL)`),
  check('bookings_status_check', sql`${t.status} IN ('CONFIRMED','CANCELLED')`),
  check('bookings_price_paise_check', sql`${t.pricePaise} > 0`), check('bookings_duration_minutes_check', sql`${t.durationMinutes} = 30`),
  check('bookings_customer_name_check', sql`length(trim(${t.customerName})) BETWEEN 1 AND 100`), check('bookings_email_check', sql`length(${t.email}) BETWEEN 3 AND 254`)]);
