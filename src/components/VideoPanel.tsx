'use client';
import { useRef, useState } from 'react';
export default function VideoPanel({ video, poster }: { video: string; poster: string | null }) {
  const [src, setSrc] = useState(video); const [pst, setPst] = useState(poster); const [msg, setMsg] = useState('');
  const attempts = useRef(0);
  async function fresh(): Promise<boolean> {
    try {
      const r = await fetch('/api/media-token', { cache: 'no-store' });
      if (!r.ok) { setMsg('Your session has ended. Please sign in again.'); return false; }
      const j = await r.json(); if (!j.video) { setMsg('Video unavailable.'); return false; }
      setSrc(j.video); setPst(j.poster); setMsg(''); return true;
    } catch { setMsg('Network error while refreshing your video link.'); return false; }
  }
  async function onError() {
    if (attempts.current >= 1) { setMsg('Could not load your video. Please reload the page.'); return; }
    attempts.current += 1; setMsg('Refreshing your secure video link…'); await fresh();
  }
  // Links expire after 15 minutes: refresh just before a download so the click never hits an expired link.
  async function beforeDownload(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.currentTarget.dataset.fresh === '1') { delete e.currentTarget.dataset.fresh; return; }
    e.preventDefault(); const a = e.currentTarget; if (await fresh()) { setTimeout(() => { a.dataset.fresh = '1'; a.click(); }, 50); }
  }
  return (
    <>
      <div className="phone">
        <video key={src} controls playsInline preload="metadata" poster={pst ?? undefined} src={src} aria-label="Your 2026 Padel Wrapped video, 9 by 16, with music and no speech" onLoadedData={() => { attempts.current = 0; }} onError={onError} />
        <p className="vstate" role="status" aria-live="polite" hidden={!msg}>{msg}</p>
      </div>
      <div className="actions">
        <a className="btn btn-primary" href={`${src}&dl=1`} download="sevenoaks-padel-wrapped-2026.mp4" onClick={beforeDownload}>Download video</a>
        <a className="btn btn-ghost" href="#share">Share</a>
      </div>
    </>
  );
}
