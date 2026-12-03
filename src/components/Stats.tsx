import type { Stats } from '@/lib/members';
import CountUp from './CountUp';
import Reveal from './Reveal';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dshort = (iso: string) => { const d = new Date(iso + 'T12:00:00Z'); return `${d.getUTCDate()} ${d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' })}`; };
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 'es'}`.replace('matchs', 'matches');

function Bars({ rows, topIdx, label, alt = false, named = false }: { rows: { l: string; v: number; short?: string }[]; topIdx: number; label: string; alt?: boolean; named?: boolean }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return (
    <figure style={{ margin: 0 }} aria-label={label}>
      <ul className={`rows ${named ? 'named' : ''}`}>
        {rows.map((r, i) => (
          <li key={r.l}>
            <span className="l">{r.short ? <><span aria-hidden="true">{r.short}</span><span className="sr">{r.l}</span></> : r.l}</span>
            <span className="track" aria-hidden="true"><span className={`fill ${i === topIdx ? 'top' : alt ? 'alt' : ''}`} style={{ ['--w' as string]: String(Math.max(0.02, r.v / max)) }} /></span>
            <span className="v">{r.v}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function StatsSection({ s }: { s: Stats }) {
  const n = s.matches; const rich = n >= 5;
  const sev = s.by_venue['Sevenoaks'] ?? 0; const away = n - sev;
  const courts = Object.entries(s.courts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l, v]) => ({ l, v }));
  const days = DAYS.map((d) => ({ l: d, short: d.slice(0, 3), v: s.days[d] ?? 0 }));
  const dTop = days.findIndex((d) => d.l === s.fav_day.name);
  const months = MONTHS.filter((m) => s.months[m] !== undefined).map((m) => ({ l: m, short: m.slice(0, 3), v: s.months[m] }));
  const mTop = months.findIndex((m) => m.l === s.busiest_month.name);
  const hasSwitch = s.indoor > 0 && s.outdoor > 0 && !!s.first_indoor;
  let d = 0; const next = () => (d += 60);
  return (
    <>
      <h2 className="section-title" id="stats">Your year in numbers</h2>
      <p className="section-sub">The same figures as your video, in text. Updated to {dshort(s.as_of.slice(0, 10))}, {s.year}.</p>
      {!rich && (
        <p className="note" role="note"><b>Off the mark in {s.year}.</b> {n === 1 ? 'You’ve played 1 match' : `You’ve played ${n} matches`} so far, so some charts are tucked away until there’s more to show. Wrapped comes alive with a few more sessions.</p>
      )}
      <div className="grid" style={{ marginTop: 16 }}>
        <Reveal className="stat" delay={next()}><h3>Matches</h3><p className="big"><CountUp value={n} /></p>
          <p>{sev} at Sevenoaks Padel{away > 0 ? ` · ${away} elsewhere` : ''}</p></Reveal>
        <Reveal className="stat" delay={next()}><h3>Hours on court</h3><p className="big"><CountUp value={s.hours} decimals={s.hours % 1 === 0 ? 0 : 1} /></p>
          <p>Average {s.avg_minutes} minutes a match</p></Reveal>
        {s.first_match && <Reveal className="stat" delay={next()}><h3>First match of {s.year}</h3><p className="big white">{dshort(s.first_match)}</p>
          <p className="muted">{hasSwitch ? `Indoors since ${dshort(s.first_indoor!)}` : 'And counting'}</p></Reveal>}
        {s.fav_slot.name && <Reveal className="stat" delay={next()}><h3>Time of day</h3><p className="big white">{s.fav_slot.name}</p>
          <p>{s.fav_slot.count} of {n} matches{s.fav_start_hour.hour !== null ? ` · favourite start ${String(s.fav_start_hour.hour).padStart(2, '0')}:00` : ''}</p></Reveal>}
        {s.busiest_week.count > 1 && s.busiest_week.week_commencing && <Reveal className="stat" delay={next()}><h3>Biggest week</h3><p className="big"><CountUp value={s.busiest_week.count} /> <span style={{ fontSize: '1.4rem' }}>matches</span></p>
          <p>Week of {dshort(s.busiest_week.week_commencing)}</p>{s.longest_streak.days > 1 && s.longest_streak.start && <p className="muted">Longest streak: {s.longest_streak.days} days in a row from {dshort(s.longest_streak.start)}</p>}</Reveal>}
        {s.profile?.level != null && <Reveal className="stat" delay={next()}><h3>Playing level</h3><p className="big"><CountUp value={s.profile.level} decimals={2} /></p>
          <p>{s.profile.membership ?? 'On Matchpoint'}</p></Reveal>}
        {hasSwitch && <Reveal className="stat wide" delay={next()}><h3>The big switch</h3>
          <Bars named label={`Outdoor ${s.outdoor} matches, indoor ${s.indoor} matches`} topIdx={s.outdoor >= s.indoor ? 0 : 1} rows={[{ l: `Outdoor matches`, v: s.outdoor }, { l: `Indoor matches`, v: s.indoor }]} alt /></Reveal>}
        {s.fav_court.name && <Reveal className="stat" delay={next()}><h3>Your home court</h3><p className="big white" style={{ fontSize: 'clamp(2rem,7vw,2.8rem)' }}>{s.fav_court.name}</p>
          <p>{plural(s.fav_court.count, 'match')} here</p>{rich && courts.length > 1 && <Bars named label="Matches by court" rows={courts} topIdx={0} />}</Reveal>}
        {rich && s.fav_day.name && <Reveal className="stat" delay={next()}><h3>Your day: {s.fav_day.name}s</h3><p className="muted">{s.fav_day.count} of {n} matches</p>
          <Bars label="Matches by day of the week" rows={days} topIdx={dTop} /></Reveal>}
        {rich && months.length > 1 && <Reveal className="stat" delay={next()}><h3>Busiest month: {s.busiest_month.name}</h3><p className="muted">{s.busiest_month.count} matches</p>
          <Bars label="Matches by month" rows={months} topIdx={mTop} /></Reveal>}
        {!rich && s.fav_day.name && <Reveal className="stat" delay={next()}><h3>Your day</h3><p className="big white">{s.fav_day.name}</p><p>{plural(s.fav_day.count, 'match')}</p></Reveal>}
      </div>
    </>
  );
}
