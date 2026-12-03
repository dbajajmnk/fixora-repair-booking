import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

function key() {
  const value = process.env.BOOKING_TOKEN_KEY;
  if (!value || !/^[0-9a-f]{64}$/i.test(value)) throw new Error('Booking token encryption key is not configured');
  return Buffer.from(value, 'hex');
}
export function digestToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
export function encryptToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map(part => part.toString('base64url')).join('.');
}
export function decryptToken(value: string) {
  const [iv, tag, encrypted] = value.split('.').map(part => Buffer.from(part, 'base64url'));
  const decipher = createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
export function createBookingToken() {
  const token = randomBytes(32).toString('base64url');
  return { token, digest: digestToken(token), ciphertext: encryptToken(token) };
}
