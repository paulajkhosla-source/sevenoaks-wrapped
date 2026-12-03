import { neon } from '@neondatabase/serverless';

export const WINDOW_MS = 15 * 60 * 1000;
const intEnv = (v: string | undefined, d: number) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : d;
};
export const MAX_IP_FAILS = intEnv(process.env.WRAPPED_MAX_IP_FAILS, 5);
export const MAX_NUMBER_FAILS = intEnv(process.env.WRAPPED_MAX_NUMBER_FAILS, 8);

type Hit = { ts: string };

function waitSeconds(rows: Hit[], max: number, now: number): number {
  if (rows.length < max) return 0;
  const first = new Date(rows[rows.length - max]!.ts).getTime();
  return Math.max(0, Math.ceil((first + WINDOW_MS - now) / 1000));
}

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url, { fetchOptions: { cache: 'no-store' } });
}

let schemaReady = false;
async function ensureSchema(db: NonNullable<ReturnType<typeof sql>>) {
  if (schemaReady) return;
  await db`CREATE TABLE IF NOT EXISTS rate_events (
    key text NOT NULL,
    ts timestamptz NOT NULL DEFAULT now()
  )`;
  await db`CREATE INDEX IF NOT EXISTS rate_events_key_ts ON rate_events (key, ts)`;
  schemaReady = true;
}

type Mem = { buckets: Map<string, number[]> };
function mem(): Mem {
  const g = globalThis as typeof globalThis & { __wrappedRl?: Mem };
  if (!g.__wrappedRl) g.__wrappedRl = { buckets: new Map() };
  return g.__wrappedRl;
}

function memHits(key: string, now: number): number[] {
  const store = mem();
  const fresh = (store.buckets.get(key) ?? []).filter((t) => t > now - WINDOW_MS);
  store.buckets.set(key, fresh);
  return fresh;
}

/** Seconds to wait if blocked, else 0. Neon when DATABASE_URL is set; otherwise in-memory (local/dev only). */
export async function blockedFor(ip: string, numKey: string, now = Date.now()): Promise<number> {
  const db = sql();
  if (!db) {
    const ipHits = memHits('ip:' + ip, now).map((t) => ({ ts: new Date(t).toISOString() }));
    const numHits = memHits('num:' + numKey, now).map((t) => ({ ts: new Date(t).toISOString() }));
    return Math.max(waitSeconds(ipHits, MAX_IP_FAILS, now), waitSeconds(numHits, MAX_NUMBER_FAILS, now));
  }
  await ensureSchema(db);
  const since = new Date(now - WINDOW_MS).toISOString();
  await db`DELETE FROM rate_events WHERE ts < ${since}`;
  const ipRows = (await db`SELECT ts FROM rate_events WHERE key = ${'ip:' + ip} AND ts >= ${since} ORDER BY ts`) as Hit[];
  const numRows = (await db`SELECT ts FROM rate_events WHERE key = ${'num:' + numKey} AND ts >= ${since} ORDER BY ts`) as Hit[];
  return Math.max(waitSeconds(ipRows, MAX_IP_FAILS, now), waitSeconds(numRows, MAX_NUMBER_FAILS, now));
}

export async function recordFailure(ip: string, numKey: string) {
  const db = sql();
  if (!db) {
    const now = Date.now();
    for (const key of ['ip:' + ip, 'num:' + numKey]) {
      const hits = memHits(key, now);
      hits.push(now);
      mem().buckets.set(key, hits);
    }
    return;
  }
  await ensureSchema(db);
  await db`INSERT INTO rate_events (key) VALUES (${'ip:' + ip}), (${'num:' + numKey})`;
}
