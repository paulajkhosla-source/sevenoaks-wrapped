'use client';
import { useEffect, useRef, useState } from 'react';
// Renders the final value on the server; on the client counts up once visible (skipped for reduced motion).
export default function CountUp({ value, decimals = 0, prefix = '' }: { value: number; decimals?: number; prefix?: string }) {
  const [v, setV] = useState(value); const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current!; let raf = 0; let started = false;
    const run = () => {
      if (started) return; started = true; const t0 = performance.now(); const D = 1100;
      const tick = (t: number) => { const p = Math.min(1, (t - t0) / D); setV(value * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(tick); };
      setV(0); raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{prefix}{v.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</span>;
}
