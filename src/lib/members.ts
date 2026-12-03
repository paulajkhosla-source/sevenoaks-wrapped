import fs from 'node:fs';
import path from 'node:path';

export type Stats = {
  year: number; as_of: string; matches: number; hours: number; avg_minutes: number;
  by_venue: Record<string, number>; fav_court: { name: string | null; count: number }; courts: Record<string, number>;
  indoor: number; outdoor: number; fav_day: { name: string | null; count: number }; days: Record<string, number>;
  fav_slot: { name: string | null; count: number }; fav_start_hour: { hour: number | null; count: number };
  busiest_month: { name: string | null; count: number }; months: Record<string, number>;
  busiest_week: { week_commencing: string | null; count: number }; longest_streak: { days: number; start: string | null };
  first_match: string | null; persona: string; first_indoor: string | null;
  profile: { level?: number; membership?: string } | null;
};
export type Member = { id: string; first: string | null; stats: Stats; video: string | null; poster: string | null };
type Db = { generatedAt: string; members: Record<string, Member> };

// STORAGE ADAPTER (local demo): private data + media live on disk under data-private/ and are never in /public.
// Deploy: replace with Neon (hashes, lockout) + private Vercel Blob (media).
export const DATA_DIR = path.join(process.cwd(), 'data-private');
let cache: Db | null = null;
function db(): Db {
  if (!cache) cache = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'members.json'), 'utf8'));
  return cache!;
}
export const findByCredential = (hash: string): Member | null => (Object.hasOwn(db().members, hash) ? db().members[hash] : null);
export const findById = (id: string): Member | null => Object.values(db().members).find((m) => m.id === id) ?? null;
export const mediaPath = (file: string) => path.join(DATA_DIR, 'media', path.basename(file));
