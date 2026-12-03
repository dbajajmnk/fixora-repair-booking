import { BookingError } from '../services/booking-input';
const headers = { 'Cache-Control':'private, no-store', 'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff' };
export function privateSuccess<T>(data:T) { return Response.json(data,{headers}); }
export function privateFailure(error:unknown) {
  if (error instanceof BookingError) return Response.json({error:{code:error.code,message:error.message}},{status:error.status,headers});
  return Response.json({error:{code:'TEMPORARILY_UNAVAILABLE',message:'We could not complete your request. Please try again.'}},{status:503,headers});
}
export function assertSameOrigin(request:Request) {
  const origin=request.headers.get('origin');
  if ((origin && origin!==new URL(request.url).origin) || request.headers.get('sec-fetch-site')==='cross-site') {
    throw new BookingError('FORBIDDEN',403,'Request origin is not permitted.');
  }
}
