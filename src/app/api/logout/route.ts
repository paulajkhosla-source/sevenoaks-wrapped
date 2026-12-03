import { NextResponse } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST() {
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'private, no-store' } });
  res.cookies.set(SESSION_COOKIE, '', sessionCookieOptions(0));
  return res;
}
