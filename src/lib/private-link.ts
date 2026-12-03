// Keep bearer credentials in a URL fragment, not the HTTP request path or query.
export function privateBookingLink(origin:string, token:string) {
  return new URL('/booking#'+encodeURIComponent(token),origin).href;
}
export function tokenFromFragment(fragment:string): string | null {
  try {
    const token=decodeURIComponent(fragment.replace(/^#/,''));
    return /^[A-Za-z0-9_-]{43}$/.test(token)?token:null;
  } catch { return null; }
}
