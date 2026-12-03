const headers = { 'Cache-Control': 'no-store' };
export function publicSuccess<T>(data: T) { return Response.json(data, { headers }); }
export function publicUnavailable() {
  return Response.json({ error: { code: 'TEMPORARILY_UNAVAILABLE', message: 'We could not load this information. Please try again.' } }, { status: 503, headers });
}
