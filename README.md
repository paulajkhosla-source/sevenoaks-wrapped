# Sevenoaks Wrapped (demo)

A member self-service year-in-review site for Sevenoaks Padel Club. This public repo and live demo use **fake members and synthetic bookings only**. No real club data is included.

Live demo: https://sevenoakswrapped.vercel.app

## Demo logins (all fake)

Surname + member number, either field is fine (punctuation and accents are ignored):

| Surname | Member number |
| --- | --- |
| Example | FAKE-1001 |
| Demo | FAKE-1002 |
| Sample | FAKE-1003 |
| Placeholder | FAKE-1004 |
| Testcase | FAKE-1005 |
| O'Test-Brown | FAKE-1006 |
| Nomatches | FAKE-1007 |

`Nomatches` signs in but has no video (zero bookings).

## Local run

```bash
cp .env.example .env.local
# set WRAPPED_SECRET to a long random hex string
# set DATABASE_URL to a Neon connection string (optional for a first look)
npm install
npm run dev
```

`NEXT_PUBLIC_DEMO=1` shows the demo banner. Login rate limits and lockouts are stored in Neon (`db/schema.sql`). If `DATABASE_URL` is unset, an in-memory limiter is used so `npm run dev` still works; it will not persist across serverless instances.

## What is not in this repo

- Real member lists, bookings, or videos
- `.env` / `.env.local` and secrets
- The Python render pipeline (kept separately)

Hashes in `data-private/members.json` are HMACs of normalised credentials. They only work with the `WRAPPED_SECRET` set on the deployment, which is not in this repo.
