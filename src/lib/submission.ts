import type { BookingInput } from './booking';
export type PendingSubmission = { key: string; input: BookingInput };
export function sameInput(a: BookingInput,b: BookingInput) {
  return a.serviceId===b.serviceId && a.slotId===b.slotId && a.name===b.name && a.email===b.email;
}
export function prepareSubmission(input:BookingInput, previous:PendingSubmission|null, newKey:()=>string):PendingSubmission {
  if(previous) {
    if(!sameInput(input,previous.input)) throw new Error('Resolve the previous submission before changing details.');
    return previous;
  }
  return { key:newKey(),input };
}
export { contactErrors } from './contact-validation';
