import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { DEMO_ON } from '@/lib/demo';
import RacketBriefBanner from '@/components/RacketBriefBanner';
import { RB_BANNER_KEY } from '@/lib/racketbrief-banner';

const poppins = localFont({
  variable: '--font-poppins', display: 'swap',
  src: [
    { path: '../fonts/Poppins-Regular.ttf', weight: '400' }, { path: '../fonts/Poppins-Medium.ttf', weight: '500' },
    { path: '../fonts/Poppins-SemiBold.ttf', weight: '600' }, { path: '../fonts/Poppins-Bold.ttf', weight: '700' },
    { path: '../fonts/Poppins-Black.ttf', weight: '900' },
  ],
});
export const metadata: Metadata = {
  title: 'Your 2026 Padel Wrapped · Sevenoaks Padel Club',
  description: 'Members: find your 2026 Padel Wrapped video.',
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: '/logo-192.png', apple: '/logo-192.png' },
};
export const viewport: Viewport = { themeColor: '#020A58', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={poppins.variable}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem(${JSON.stringify(RB_BANNER_KEY)})==='1')document.documentElement.setAttribute('data-rb-banner','off')}catch(e){}` }} />
        <a className="skip" href="#main">Skip to content</a>
        <div className="ambient" aria-hidden="true">
          <span className="ring r1" /><span className="ring r2" /><span className="ring r3" />
          <span className="ball b1" /><span className="ball b2" /><span className="ball b3" /><span className="ball b4" />
        </div>
        <div className="app">
          <RacketBriefBanner />
          {DEMO_ON && (
            <div className="demo-banner" role="note"><b>DEMO</b>All members, numbers and matches are fake. Real club data to follow.</div>
          )}
          {children}
        </div>
      </body>
    </html>
  );
}
