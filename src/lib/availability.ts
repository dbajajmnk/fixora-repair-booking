export type Service = { id: string; name: string; description: string; pricePaise: number; durationMinutes: number };
export type Slot = { id: number; startsAt: string; endsAt: string };
export const SHOP_TIMEZONE = 'Asia/Kolkata';
export function slotDate(slot: Slot) {
  return new Intl.DateTimeFormat('en-IN', { timeZone: SHOP_TIMEZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(slot.startsAt));
}
export function slotTime(slot: Slot) {
  const format = new Intl.DateTimeFormat('en-IN', { timeZone: SHOP_TIMEZONE, hour: 'numeric', minute: '2-digit', hour12: true });
  return format.format(new Date(slot.startsAt)) + ' – ' + format.format(new Date(slot.endsAt));
}
