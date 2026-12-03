'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO_LOGINS } from '@/lib/demo';

type Err = { text: string; kind: 'invalid' | 'limit' | 'missing' | 'net' } | null;
const Icon = ({ lock }: { lock?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {lock ? <path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" /> : <><circle cx="12" cy="12" r="10" stroke="#FF9A66" strokeWidth="2.2" /><path d="M12 7v6M12 16.5v.5" stroke="#FF9A66" strokeWidth="2.4" strokeLinecap="round" /></>}
  </svg>
);

export default function LoginForm({ demo }: { demo: boolean }) {
  const router = useRouter();
  const [surname, setSurname] = useState(''); const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<Err>(null);
  const [until, setUntil] = useState<number | null>(null); const [left, setLeft] = useState(0);
  const surnameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!until) return;
    const tick = () => { const s = Math.max(0, Math.ceil((until - Date.now()) / 1000)); setLeft(s); if (s === 0) { setUntil(null); setErr(null); } };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, [until]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy || until) return;
    setBusy(true); setErr(null);
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ surname, number }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { router.push('/wrapped'); router.refresh(); return; }
      if (r.status === 429) { setUntil(Date.now() + (j.retryAfter ?? 60) * 1000); setErr({ text: j.error, kind: 'limit' }); }
      else { setErr({ text: j.error ?? 'Something went wrong. Please try again.', kind: r.status === 400 ? 'missing' : 'invalid' }); if (r.status === 400) (surname.trim() ? document.getElementById('number') : surnameRef.current)?.focus(); }
    } catch { setErr({ text: 'We couldn’t reach the server. Check your connection and try again.', kind: 'net' }); }
    setBusy(false);
  }
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return (
    <>
      <form className="card login-card" onSubmit={submit} noValidate aria-labelledby="login-h">
        <h2 id="login-h">Find your Wrapped</h2>
        <p className="help">Use your surname and club member number.</p>
        <div className="field">
          <label htmlFor="surname">Surname</label>
          <input id="surname" ref={surnameRef} name="surname" autoComplete="family-name" autoCapitalize="words" spellCheck={false} value={surname} onChange={(e) => setSurname(e.target.value)} aria-invalid={err?.kind === 'missing' && !surname.trim()} aria-describedby="login-alert" required />
        </div>
        <div className="field">
          <label htmlFor="number">Member number</label>
          <span className="help" id="help-number">It’s on your membership. Not sure? Ask reception.</span>
          <input id="number" name="number" inputMode="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={number} onChange={(e) => setNumber(e.target.value)} aria-invalid={err?.kind === 'missing' && !number.trim()} aria-describedby="login-alert help-number" required />
        </div>
        <div className="alert-slot" id="login-alert" role="alert">
          {err && (
            <div className={`alert ${err.kind === 'limit' ? 'limit' : ''}`} data-testid="login-error" data-kind={err.kind}>
              <Icon lock={err.kind === 'limit'} /><span>{err.text}</span>
            </div>
          )}
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy || !!until} aria-disabled={busy || !!until}>
          {until ? <>Try again in <span aria-hidden="true">{mm}</span><span className="sr">{Math.max(1, Math.ceil(left / 60))} {Math.ceil(left / 60) <= 1 ? 'minute' : 'minutes'}</span></> : busy ? 'Checking…' : 'Open my 2026 Wrapped'}
        </button>
        <p className="fine">We only use these details to find your own video. <a href="/privacy">Privacy notice</a></p>
      </form>
      {demo && (
        <details className="demo" open>
          <summary>Demo logins (fake members)</summary>
          <ul>
            {DEMO_LOGINS.map((d) => (
              <li key={d.number}>
                <div className="who"><b>{d.surname} · <code>{d.number}</code></b><span>{d.note}</span></div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSurname(d.surname); setNumber(d.number); setErr(null); surnameRef.current?.focus(); }} aria-label={`Fill in demo login for ${d.surname}`}>Use</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
