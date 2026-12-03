'use client';
import { useCallback, useEffect, useState } from 'react';
import { RB_BANNER_HREF, RB_BANNER_KEY } from '@/lib/racketbrief-banner';

export default function RacketBriefBanner() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(RB_BANNER_KEY) === '1') {
        document.documentElement.setAttribute('data-rb-banner', 'off');
        setOpen(false);
      }
    } catch { /* private mode: keep the banner */ }
  }, []);

  const dismiss = useCallback(() => {
    try { localStorage.setItem(RB_BANNER_KEY, '1'); } catch { /* ignore */ }
    document.documentElement.setAttribute('data-rb-banner', 'off');
    setOpen(false);
  }, []);

  if (!open) return null;

  return (
    <div className="rb-banner" role="complementary" aria-label="RacketBrief">
      <a className="rb-banner-link" href={RB_BANNER_HREF} rel="noopener">
        <img className="rb-banner-mark" src="/racketbrief-icon.svg" width={18} height={18} alt="" />
        <span className="rb-copy-wide">Find your perfect padel racket</span>
        <span className="rb-cta rb-cta-wide"><span className="rb-name">Try RacketBrief</span> →</span>
        <span className="rb-copy-narrow">Find your padel racket:{' '}</span>
        <span className="rb-cta rb-cta-narrow"><span className="rb-name">RacketBrief</span> →</span>
      </a>
      <button type="button" className="rb-banner-close" aria-label="Dismiss RacketBrief banner" onClick={dismiss}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
