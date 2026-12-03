import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, SESSION_SECONDS, credentialHash, numberKey, sign } from '@/lib/auth';
import { blockedFor, recordFailure } from '@/lib/ratelimit';
import { clientIp } from '@/lib/ip';
import { findByCredential } from '@/lib/members';
import { normNumber, normSurname } from '@/lib/normalise';

export const dynamic = 'force-dynamic';
const GENERIC = 'We couldn’t find a match for those details. Check your surname and member number and try again.';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const noStore = { 'Cache-Control': 'no-store' };

export async function POST(req: NextRequest) {
  // Basic CSRF defence: same-origin only.
  const origin = req.headers.get('origin');
  let sameOrigin = req.headers.get('sec-fetch-site') !== 'cross-site';
  if (origin) { try { sameOrigin = sameOrigin && new URL(origin).host === req.nextUrl.host; } catch { sameOrigin = false; } }
  if (!sameOrigin) return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore });

  let body: { surname?: unknown; number?: unknown } = {};
  try { body = await req.json(); } catch { /* fallthrough */ }
  const surname = typeof body.surname === 'string' ? body.surname.slice(0, 80) : '';
  const number = typeof body.number === 'string' ? body.number.slice(0, 40) : '';
  const sn = normSurname(surname), nn = normNumber(number);
  if (!sn || !nn) return NextResponse.json({ error: 'Please enter both your surname and your member number.', code: 'missing' }, { status: 400, headers: noStore });

  const ip = clientIp(req);
  const nk = numberKey(nn);
  const wait = await blockedFor(ip, nk);
  if (wait > 0) {
    return NextResponse.json(
      { error: `Too many attempts. For security, please wait ${Math.ceil(wait / 60)} minute${wait > 60 ? 's' : ''} before trying again.`, code: 'rate_limited', retryAfter: wait },
      { status: 429, headers: { ...noStore, 'Retry-After': String(wait) } },
    );
  }

  const member = findByCredential(credentialHash(sn, nn));
  if (!member) {
    await recordFailure(ip, nk);
    await sleep(500); // slow down guessing; identical response for wrong surname, wrong number, or unknown member
    return NextResponse.json({ error: GENERIC, code: 'invalid' }, { status: 401, headers: noStore });
  }

  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.set(SESSION_COOKIE, sign({ k: 's', id: member.id, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_SECONDS,
  });
  return res;
}
