import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-wrapped_session' : 'wrapped_session';
export const SESSION_SECONDS = 30 * 60;
/** Attributes must match on set and clear. __Host- cookies are ignored by the browser unless Secure and Path=/ are set and Domain is omitted. */
export const sessionCookieOptions = (maxAge: number) => ({
  httpOnly: true as const,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge,
  ...(maxAge === 0 ? { expires: new Date(0) } : {}),
});
export const MEDIA_SECONDS = 15 * 60;

function secret(): string {
  const s = process.env.WRAPPED_SECRET;
  if (!s || s.length < 32) throw new Error('WRAPPED_SECRET is not set (min 32 chars)');
  return s;
}
export const subKey = (label: string) => crypto.createHmac('sha256', secret()).update(label).digest();

const b64 = (b: Buffer | string) => Buffer.from(b).toString('base64url');
export function sign(payload: Record<string, unknown>): string {
  const body = b64(JSON.stringify(payload));
  const mac = crypto.createHmac('sha256', subKey('token')).update(body).digest('base64url');
  return `${body}.${mac}`;
}
export function verify<T = Record<string, unknown>>(token: string | undefined | null): (T & { exp: number }) | null {
  if (!token || token.length > 600) return null;
  const [body, mac, extra] = token.split('.');
  if (!body || !mac || extra !== undefined) return null;
  const expected = crypto.createHmac('sha256', subKey('token')).update(body).digest();
  const given = Buffer.from(mac, 'base64url');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return typeof p.exp === 'number' && p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}

export const credentialHash = (surnameNorm: string, numberNorm: string) =>
  crypto.createHmac('sha256', subKey('cred')).update(`${surnameNorm}|${numberNorm}`).digest('hex');
/** Lockout key per member number, independent of whether the number exists (so lockout leaks nothing). */
export const numberKey = (numberNorm: string) => crypto.createHmac('sha256', subKey('num')).update(numberNorm).digest('hex').slice(0, 24);

export async function currentMemberId(): Promise<string | null> {
  const t = (await cookies()).get(SESSION_COOKIE)?.value;
  const p = verify<{ id: string; k: 's' }>(t);
  return p && p.k === 's' ? p.id : null;
}
export const mediaToken = (id: string, kind: 'video' | 'poster') =>
  sign({ k: 'm', id, kind, exp: Math.floor(Date.now() / 1000) + MEDIA_SECONDS });
