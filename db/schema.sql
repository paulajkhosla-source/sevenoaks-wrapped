-- Rate-limit / lockout counters for the member login. Demo and production share this schema.
CREATE TABLE IF NOT EXISTS rate_events (
  key text NOT NULL,
  ts timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_key_ts ON rate_events (key, ts);
