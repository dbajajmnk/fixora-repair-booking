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
export function contactErrors(name:string,email:string):Record<string,string> {
  const errors:Record<string,string>={};
  if(!name.trim()||name.trim().length>100||/[\x00-\x1f\x7f]/.test(name.trim())) errors.name='Enter a name of 1–100 characters.';
  if(email.trim().length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email.trim())||email.trim().split('@').length!==2||/[\x00-\x1f\x7f]/.test(email.trim())) errors.email='Enter a valid email address.';
  return errors;
}
