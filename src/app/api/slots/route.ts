import { publicSuccess, publicUnavailable } from '../../../server/http/public-response';
import { listAvailableSlots } from '../../../server/services/availability';
import { SHOP_TIMEZONE } from '../../../lib/availability';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { return publicSuccess({ slots: await listAvailableSlots(), timezone: SHOP_TIMEZONE }); }
  catch { return publicUnavailable(); }
}
