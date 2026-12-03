import type { NextRequest } from 'next/server';
/** Client IP for rate limiting. Only headers Vercel sets are trusted, unless WRAPPED_TRUST_XFF=1 for local smoke tests. */
export function clientIp(req: NextRequest): string {
  const trustXff = process.env.WRAPPED_TRUST_XFF === '1';
  const trusted = req.headers.get('x-vercel-forwarded-for')
    ?? req.headers.get('x-real-ip')
    ?? (trustXff ? req.headers.get('x-forwarded-for') : null);
  if (trusted) return trusted.split(',')[0].trim();
  return 'unknown';
}
