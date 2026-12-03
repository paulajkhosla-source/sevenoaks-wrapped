import type { NextRequest } from 'next/server';
/** Client IP for rate limiting. Only headers Vercel sets are trusted. */
export function clientIp(req: NextRequest): string {
  const trusted = req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-real-ip');
  if (trusted) return trusted.split(',')[0].trim();
  return 'unknown';
}
