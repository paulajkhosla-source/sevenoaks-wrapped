// Turns import/out (csv_import.py + batch_render.py output) into the private data the site serves.
// Stores only a keyed hash of surname+number (no plain surnames/numbers/emails), minimised stats, and random media keys.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { normSurname, normNumber } from '../src/lib/normalise.js';
const root = path.resolve(import.meta.dirname, '..'); const src = path.resolve(root, '../import/out');
const envFile = path.join(root, '.env.local');
const env = fs.existsSync(envFile) ? Object.fromEntries(fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(l => l.includes('=') && !l.trim().startsWith('#')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^(["'])(.*)\1$/, '$2')])) : {};
const secret = process.env.WRAPPED_SECRET || env.WRAPPED_SECRET; if (!secret) throw new Error('WRAPPED_SECRET missing');
const sub = (label) => crypto.createHmac('sha256', secret).update(label).digest();
const credKey = sub('cred');
const manifest = JSON.parse(fs.readFileSync(path.join(src, 'PRIVATE-manifest.json'), 'utf8'));
const outDir = path.join(root, 'data-private'); fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(path.join(outDir, 'media'), { recursive: true });
const keep = ['year', 'as_of', 'matches', 'hours', 'avg_minutes', 'by_venue', 'fav_court', 'courts', 'indoor', 'outdoor', 'fav_day', 'days', 'fav_slot', 'fav_start_hour', 'busiest_month', 'months', 'busiest_week', 'longest_streak', 'first_match', 'persona', 'first_indoor', 'profile'];
const members = {}; const summary = [];
for (const m of manifest.members) {
  const stats = JSON.parse(fs.readFileSync(path.join(src, m.stats), 'utf8')); const min = Object.fromEntries(keep.map(k => [k, stats[k]]));
  const h = crypto.createHmac('sha256', credKey).update(`${normSurname(m.surname)}|${normNumber(m.member_number)}`).digest('hex');
  if (members[h]) throw new Error('credential collision'); // two members with identical surname+number would be ambiguous
  const dir = path.dirname(path.join(src, m.stats)); const mp4 = path.join(dir, 'padel-wrapped.mp4'); let video = null, poster = null;
  if (stats.matches > 0 && fs.existsSync(mp4)) {
    video = crypto.randomBytes(16).toString('hex') + '.mp4'; poster = crypto.randomBytes(16).toString('hex') + '.jpg';
    fs.copyFileSync(mp4, path.join(outDir, 'media', video));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '2.6', '-i', mp4, '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '4', path.join(outDir, 'media', poster)]);
  }
  members[h] = { id: crypto.randomBytes(9).toString('base64url'), first: m.first_name || null, stats: min, video, poster };
  summary.push(`member #${summary.length + 1}: ${stats.matches} matches, video=${video ? 'yes' : 'no'}`);
}
fs.writeFileSync(path.join(outDir, 'members.json'), JSON.stringify({ generatedAt: new Date().toISOString(), members }));
console.log(`prepared ${Object.keys(members).length} members\n` + summary.join('\n'));
