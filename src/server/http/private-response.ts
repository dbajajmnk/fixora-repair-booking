import { BookingError } from '../services/booking-input';
const headers = { 'Cache-Control':'private, no-store', 'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff' };
export function privateSuccess<T>(data:T) { return Response.json(data,{headers}); }
export function privateFailure(error:unknown) {
  if (error instanceof BookingError) return Response.json({error:{code:error.code,message:error.message}},{status:error.status,headers});
  return Response.json({error:{code:'TEMPORARILY_UNAVAILABLE',message:'We could not complete your request. Please try again.'}},{status:503,headers});
}
export { assertSameOrigin } from './same-origin';
