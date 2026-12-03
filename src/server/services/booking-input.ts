import { createHash } from 'node:crypto';
import type { BookingInput } from '../../lib/booking';
export class BookingError extends Error {
  constructor(public code: string, public status: number, message: string, public fields?: Record<string,string>) { super(message); }
}
export function parseBookingInput(value: unknown): BookingInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BookingError('VALIDATION_ERROR',400,'Enter valid booking details.');
  const data = value as Record<string, unknown>;
  const fields: Record<string,string> = {};
  if (data.serviceId !== 'phone' && data.serviceId !== 'laptop') fields.serviceId = 'Choose a diagnosis service.';
  if (typeof data.slotId !== 'number' || !Number.isSafeInteger(data.slotId) || data.slotId < 1 || data.slotId > 2147483647) fields.slotId = 'Choose an appointment.';
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  if (!name || name.length > 100 || /[\x00-\x1f\x7f]/.test(name)) fields.name = 'Enter a name of 1–100 characters.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\x00-\x1f\x7f]/.test(email)) fields.email = 'Enter a valid email address.';
  if (Object.keys(fields).length) throw new BookingError('VALIDATION_ERROR',400,'Check the highlighted details.',fields);
  return { serviceId: data.serviceId as BookingInput['serviceId'], slotId: data.slotId as number, name, email };
}
export function parseIdempotencyKey(value: string | null) {
  if (!value || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) throw new BookingError('INVALID_IDEMPOTENCY_KEY',400,'A valid request key is required.');
  return value.toLowerCase();
}
export function requestHash(input: BookingInput) {
  return createHash('sha256').update(JSON.stringify([input.serviceId,input.slotId,input.name,input.email])).digest('hex');
}
