import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import SignOut from '@/components/SignOut';
import NoStoreBack from '@/components/NoStoreBack';
import VideoPanel from '@/components/VideoPanel';
import SharePanel from '@/components/SharePanel';
import StatsSection from '@/components/Stats';
import CountUp from '@/components/CountUp';
import Reveal from '@/components/Reveal';
import { currentMemberId, mediaToken } from '@/lib/auth';
import { findById } from '@/lib/members';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Your 2026 Padel Wrapped · Sevenoaks Padel Club' };

export default async function Wrapped() {
  const id = await currentMemberId(); const m = id ? findById(id) : null;
  if (!m) redirect('/');
  const s = m.stats; const name = m.first ?? 'Member';
  const persona = s.persona.split(' · ');
  const video = m.video ? `/api/media?t=${mediaToken(m.id, 'video')}` : null;
  const poster = m.poster ? `/api/media?t=${mediaToken(m.id, 'poster')}` : null;
  const hrs = s.hours % 1 === 0 ? String(s.hours) : s.hours.toFixed(1);
  const caption = `My 2026 at Sevenoaks Padel Club: ${s.matches} match${s.matches === 1 ? '' : 'es'}, ${hrs} hours${s.fav_court.name ? `, ${s.fav_court.name} regular` : ''}. #7oPWrapped`;
  return (
    <>
      <NoStoreBack />
      <header className="topbar"><Logo /><SignOut /></header>
      <main id="main" className="wrap">
        <div className="top">
          <div>{video ? <VideoPanel video={video} poster={poster} /> : (
            <div className="card empty"><p className="big">Ready for your first serve</p><p className="help" style={{ marginTop: 12 }}>There’s no video yet because we don’t have a match recorded for you in {s.year}.</p></div>
          )}</div>
          <div>
            <div className="greet"><p className="kicker">Your {s.year} Padel Wrapped</p><h1>{name}, <em>here’s your year.</em></h1></div>
            {s.matches > 0 ? (
              <>
                <p className="persona-big">{persona[0]}</p>
                <div className="persona">{persona[1] && <span className="pill">{persona[1]}</span>}{s.profile?.membership && <span className="pill dark">{s.profile.membership}</span>}</div>
                <div className="hl">
                  <div className="kpi"><span className="n"><CountUp value={s.matches} /></span><span className="l">{s.matches === 1 ? 'Match' : 'Matches'}</span></div>
                  <div className="kpi alt"><span className="n"><CountUp value={s.hours} decimals={s.hours % 1 === 0 ? 0 : 1} /></span><span className="l">Hours on court</span></div>
                </div>
                <p style={{ marginTop: 12 }}><a className="textlink" href="#stats">Prefer to read it? Jump to your stats</a></p>
              </>
            ) : (
              <div className="note" style={{ marginTop: 22 }}>
                <p><b>No matches recorded for {s.year} yet.</b></p>
                <p style={{ marginTop: 6 }}>Wrapped is built from your bookings. If you think this is wrong, please ask the club to check your records. Otherwise, we’ll see you on court.</p>
                {s.profile?.membership && <p className="persona"><span className="pill dark">{s.profile.membership}</span></p>}
                <p className="actions"><a className="btn btn-primary" href="https://sevenoakspadel.co.uk">Book a court</a></p>
              </div>
            )}
          </div>
        </div>
        {s.matches > 0 && <StatsSection s={s} />}
        {s.matches > 0 && <Reveal className="" delay={0}><div style={{ marginTop: 44 }}><SharePanel caption={caption} video={video} headline={{ matches: s.matches, hours: s.hours, persona: persona[0], court: s.fav_court.name }} /></div></Reveal>}
        <p className="section-sub" style={{ marginTop: 32, textAlign: 'center' }}>This page ends your session automatically after 30 minutes. Your video link refreshes while you’re here.</p>
      </main>
      <Footer />
    </>
  );
}
