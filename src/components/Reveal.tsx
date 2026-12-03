'use client';
import { useEffect, useRef } from 'react';
// Scroll-reveal. Content is visible by default (SSR / no-JS); JS only hides elements that are below the fold, then reveals them.
export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: React.ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) { el.classList.add('in'); return; }
    el.dataset.ready = 'true';
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const T = Tag as React.ElementType;
  return <T ref={ref} className={`reveal ${className}`} style={{ ['--d' as string]: `${delay}ms` }}>{children}</T>;
}
