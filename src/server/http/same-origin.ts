import { BookingError } from '../services/booking-input';
// This standalone app is accessed directly, not behind a trusted reverse proxy.
// Next may normalize the request URL hostname; the incoming Host is the direct HTTP authority.
// Never trust arbitrary forwarded host/protocol headers.
export function assertSameOrigin(request:Request) {
  const reject=()=>{throw new BookingError('FORBIDDEN',403,'Request origin is not permitted.');};
  const site=request.headers.get('sec-fetch-site');
  if(site==='cross-site')reject();
  const origin=request.headers.get('origin');
  if(!origin)return;
  const url=new URL(request.url);
  const host=request.headers.get('host');
  if(host&&(/[\s/\\@?#,]/.test(host)))reject();
  let expected:string;
  try {expected=new URL(url.protocol+'//'+(host??url.host)).origin;}
  catch {return reject();}
  if(origin!==expected)reject();
}
