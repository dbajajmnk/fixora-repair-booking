import { cancelPrivateBooking, readCredential } from '../../../../server/services/private-booking';
import { privateSuccess, privateFailure, assertSameOrigin } from '../../../../server/http/private-response';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request:Request) {
  try {
    assertSameOrigin(request);
    return privateSuccess({booking:await cancelPrivateBooking(readCredential(request.headers.get('authorization')))});
  } catch(error) { return privateFailure(error); }
}
