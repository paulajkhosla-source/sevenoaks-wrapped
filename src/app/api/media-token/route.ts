import { NextResponse } from 'next/server';
import { currentMemberId, mediaToken } from '@/lib/auth';
import { findById } from '@/lib/members';
export const dynamic = 'force-dynamic';
// Refreshes short-lived signed media URLs for the signed-in member (used if the page stays open > 15 min).
export async function GET() {
  const id = await currentMemberId(); const m = id ? findById(id) : null;
  if (!m) return NextResponse.json({ error: 'Unauthorised' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  return NextResponse.json(
    { video: m.video ? `/api/media?t=${mediaToken(m.id, 'video')}` : null, poster: m.poster ? `/api/media?t=${mediaToken(m.id, 'poster')}` : null },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
