import { contactErrors, type PendingSubmission } from './submission';
export const PENDING_KEY = 'fixora.pending.v1';
type StorageAccess = Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export function readPending(storage:StorageAccess):PendingSubmission|null {
  const raw=storage.getItem(PENDING_KEY);
  if(raw===null)return null;
  const value=JSON.parse(raw) as Partial<PendingSubmission>;
  const input=value?.input;
  if(typeof value?.key!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.key)||!input||
    !['phone','laptop'].includes(input.serviceId)||!Number.isSafeInteger(input.slotId)||input.slotId<1||input.slotId>2147483647||
    typeof input.name!=='string'||typeof input.email!=='string'||Object.keys(contactErrors(input.name,input.email)).length)throw new Error('Invalid pending booking');
  return {key:value.key,input:{serviceId:input.serviceId,slotId:input.slotId,name:input.name,email:input.email}};
}
export function savePending(storage:StorageAccess,value:PendingSubmission) {
  storage.setItem(PENDING_KEY,JSON.stringify(value));
}
export function clearPending(storage:StorageAccess) { storage.removeItem(PENDING_KEY); }
