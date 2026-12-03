import { and, asc, eq, gt, notExists, sql } from 'drizzle-orm';
import { getDb } from '../db';
import { services, appointmentSlots, bookings } from '../db/schema';
import type { Service, Slot } from '../../lib/availability';
export async function listServices(): Promise<Service[]> {
  return getDb().select({ id: services.id, name: services.name, description: services.description, pricePaise: services.pricePaise, durationMinutes: services.durationMinutes }).from(services).orderBy(asc(services.pricePaise));
}
export async function listAvailableSlots(): Promise<Slot[]> {
  const db = getDb();
  const occupied = db.select({ id: bookings.id }).from(bookings).where(and(eq(bookings.slotId, appointmentSlots.id), eq(bookings.status, 'CONFIRMED')));
  const rows = await db.select({ id: appointmentSlots.id, startsAt: appointmentSlots.startsAt, endsAt: appointmentSlots.endsAt }).from(appointmentSlots).where(and(gt(appointmentSlots.startsAt, sql`now()`), notExists(occupied))).orderBy(asc(appointmentSlots.startsAt));
  return rows.map(row => ({ id: row.id, startsAt: row.startsAt.toISOString(), endsAt: row.endsAt.toISOString() }));
}
