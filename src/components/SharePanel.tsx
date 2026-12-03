'use client';
import { useState } from 'react';
type Props = { caption: string; video: string | null; headline: { matches: number; hours: number; persona: string; court: string | null } };

async function storyCard(h: Props['headline']): Promise<Blob> {
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--font-poppins').trim() || 'sans-serif';
  await Promise.all(['900 100px', '700 40px'].map((f) => document.fonts.load(`${f} ${fam}`)));
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!;
  // Colours chosen for contrast: orange on navy 5.2:1 (large text), white/amber on navy 17.7:1 / 8.5:1, navy on orange 5.2:1 (large bold).
  const g = x.createLinearGradient(0, 0, W * 0.2, H); g.addColorStop(0, '#020A58'); g.addColorStop(1, '#01063A'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.lineWidth = 8; ([[200, 420, 360, 'rgba(250,77,9,.35)'], [900, 1250, 300, 'rgba(255,255,255,.14)'], [300, 1750, 420, 'rgba(250,77,9,.25)']] as const).forEach(([cx, cy, r, col]) => { x.strokeStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); });
  const logo = new Image(); logo.src = '/logo-extended.png'; await logo.decode();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W / 2 - 330, 110, 660, 190, 95); x.fill(); x.drawImage(logo, W / 2 - 280, 150, 560, 560 * logo.height / logo.width);
  x.textAlign = 'center'; x.fillStyle = '#FF9A66'; x.font = `700 64px ${fam}`; x.fillText('MY 2026 PADEL WRAPPED', W / 2, 560);
  x.fillStyle = '#FA4D09'; x.font = `900 540px ${fam}`; x.fillText(String(h.matches), W / 2, 1020);
  x.fillStyle = '#fff'; x.font = `900 150px ${fam}`; x.fillText(h.matches === 1 ? 'MATCH' : 'MATCHES', W / 2, 1180);
  x.fillStyle = '#fff'; x.font = `700 72px ${fam}`; x.fillText(`${h.hours.toLocaleString('en-GB', { maximumFractionDigits: 1 })} hours on court`, W / 2, 1340);
  x.fillStyle = '#FA4D09'; x.beginPath(); x.roundRect(110, 1450, W - 220, 150, 75); x.fill();
  x.fillStyle = '#020A58'; x.font = `900 56px ${fam}`; x.fillText(h.persona.toUpperCase(), W / 2, 1548, W - 300);
  x.fillStyle = '#FF9A66'; x.font = `700 56px ${fam}`; x.fillText('#7oPWrapped', W / 2, 1780);
  return new Promise((res) => c.toBlob((b) => res(b!), 'image/png'));
}

export default function SharePanel({ caption, video, headline }: Props) {
  const [status, setStatus] = useState(''); const [busy, setBusy] = useState(false);
  const say = (s: string) => { setStatus(''); setTimeout(() => setStatus(s), 30); };
  async function copy() {
    try { await navigator.clipboard.writeText(caption); say('Caption copied.'); } catch { say('Couldn’t copy automatically. Select the caption text and copy it.'); }
  }
  async function shareVideo() {
    if (busy) return; setBusy(true);
    try {
      if (navigator.canShare) {
        const t = await fetch('/api/media-token', { cache: 'no-store' }); const j = t.ok ? await t.json() : null;
        const res = j?.video ? await fetch(j.video, { cache: 'no-store' }) : null;
        if (!res || !res.ok) { say('Your session has expired. Reload the page to share.'); return; }
        const file = new File([await res.blob()], 'sevenoaks-padel-wrapped-2026.mp4', { type: 'video/mp4' });
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: caption }); return; }
      }
      if (navigator.share) { await navigator.share({ text: caption }); return; }
      say('Sharing isn’t available on this browser. Download the video and copy the caption instead.');
    } catch (e) { if ((e as Error).name !== 'AbortError') say('Sharing didn’t work. Download the video and copy the caption instead.'); }
    finally { setBusy(false); }
  }
  async function card() {
    try {
      const b = await storyCard(headline); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'padel-wrapped-story-card.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('Story card downloaded.');
    } catch { say('Couldn’t create the story card on this browser.'); }
  }
  return (
    <section id="share" className="card share" aria-labelledby="share-h">
      <div>
        <h2 id="share-h" className="section-title" style={{ margin: 0 }}>Share your year</h2>
        <p className="section-sub" style={{ margin: '6px 0 0' }}>Sized 9:16 (1080×1920), ready for Stories, Reels and WhatsApp Status. Sharing is entirely your choice.</p>
      </div>
      <p className="caption" id="caption">{caption}</p>
      <div className="actions" style={{ margin: 0 }}>
        {video && <button className="btn btn-primary" onClick={shareVideo} aria-disabled={busy}>{busy ? 'Preparing…' : 'Share video'}</button>}
        <button className="btn btn-ghost" onClick={copy} aria-describedby="caption">Copy caption</button>
        <button className="btn btn-ghost" onClick={card}>Story card (PNG)</button>
      </div>
      <p className="status" role="status" aria-live="polite">{status}</p>
    </section>
  );
}
