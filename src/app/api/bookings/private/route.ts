import { getPrivateBooking, readCredential } from '../../../../server/services/private-booking';
import { privateSuccess, privateFailure } from '../../../../server/http/private-response';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:Request) {
  try { return privateSuccess({booking:await getPrivateBooking(readCredential(request.headers.get('authorization')))}); }
  catch(error) { return privateFailure(error); }
}
