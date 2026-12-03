import fs from 'node:fs';
import { Readable } from 'node:stream';
import { NextRequest, NextResponse } from 'next/server';
import { currentMemberId, verify } from '@/lib/auth';
import { findById, mediaPath } from '@/lib/members';
export const dynamic = 'force-dynamic';

// Streams a member's own video/poster. Needs BOTH a valid session cookie and a signed, expiring token bound to that member.
// Media file names are random and never exposed; supports HTTP Range so iOS/Safari can seek.
export async function GET(req: NextRequest) {
  const deny = () => new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const tok = verify<{ k: string; id: string; kind: 'video' | 'poster' }>(req.nextUrl.searchParams.get('t'));
  const sid = await currentMemberId();
  if (!tok || tok.k !== 'm' || !sid || tok.id !== sid) return deny();
  const m = findById(sid); const file = m && (tok.kind === 'video' ? m.video : tok.kind === 'poster' ? m.poster : null);
  if (!file) return deny();
  const p = mediaPath(file); let size = 0; try { size = fs.statSync(p).size; } catch { return deny(); } if (!size) return deny();  const isVideo = tok.kind === 'video';
  const headers: Record<string, string> = {
    'Content-Type': isVideo ? 'video/mp4' : 'image/jpeg', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
  };
  if (isVideo && req.nextUrl.searchParams.get('dl') === '1') headers['Content-Disposition'] = 'attachment; filename="sevenoaks-padel-wrapped-2026.mp4"';
  let start = 0, end = size - 1, status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (range && (range[1] || range[2])) {
    if (range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(Number(range[2]), size - 1); }
    else { start = Math.max(0, size - Number(range[2])); }
    if (start > end || start >= size) return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Cache-Control': 'private, no-store' } });
    status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = String(end - start + 1);
  const web = Readable.toWeb(fs.createReadStream(p, { start, end })) as unknown as ReadableStream;
  return new NextResponse(web, { status, headers });
}
