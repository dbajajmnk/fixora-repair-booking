import { publicSuccess, publicUnavailable } from '../../../server/http/public-response';
import { listServices } from '../../../server/services/availability';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { return publicSuccess({ services: await listServices() }); }
  catch { return publicUnavailable(); }
}
