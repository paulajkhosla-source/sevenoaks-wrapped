'use client';
import { useEffect } from 'react';
/** If the browser restores this page from the back-forward cache after sign-out, force a fresh request so a logged-out user is redirected. */
export default function NoStoreBack() {
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);
  return null;
}
