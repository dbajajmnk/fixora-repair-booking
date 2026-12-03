import { createBooking } from '../../../server/services/bookings';
import { BookingError, parseBookingInput, parseIdempotencyKey } from '../../../server/services/booking-input';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store' };
export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) throw new BookingError('FORBIDDEN',403,'Request origin is not permitted.');
    if (request.headers.get('sec-fetch-site') === 'cross-site') throw new BookingError('FORBIDDEN',403,'Request origin is not permitted.');
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') throw new BookingError('UNSUPPORTED_MEDIA_TYPE',415,'Use JSON booking details.');
    const key = parseIdempotencyKey(request.headers.get('idempotency-key'));
    const reader = request.body?.getReader();
    if (!reader) throw new BookingError('VALIDATION_ERROR',400,'Booking details are required.');
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) { await reader.cancel(); throw new BookingError('PAYLOAD_TOO_LARGE',413,'Booking details are too large.'); }
      chunks.push(value);
    }
    let body: unknown;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { throw new BookingError('INVALID_JSON',400,'Invalid booking details.'); }
    const result = await createBooking(parseBookingInput(body), key);
    return Response.json(result,{status:result.replayed?200:201,headers});
  } catch (error) {
    if (error instanceof BookingError) return Response.json({error:{code:error.code,message:error.message,fields:error.fields}},{status:error.status,headers});
    return Response.json({error:{code:'TEMPORARILY_UNAVAILABLE',message:'We could not complete your booking. Retry with the same request key.'}},{status:503,headers});
  }
}
