-- GGMetric version-1 tables, plus the few fields the studio timeline needs
-- that the spec list does not name:
--   events.date_precision (year / month / day, so a year is not shown as January 1)
--   score_snapshots.weight_version_id (which weight row produced the number)
--   studio_headcount (reported size for the headcount lane)
-- Local Postgres. Append-only triggers protect snapshots.

DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

CREATE TABLE publishers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  igdb_id integer
);

CREATE TABLE studios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  location text,
  founded date,
  closed date,
  current_owner_id uuid REFERENCES publishers (id),
  igdb_id integer,
  logo_url text
);

CREATE TABLE sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text,
  outlet text,
  title text,
  published_at timestamptz,
  fetched_at timestamptz,
  kind text NOT NULL CHECK (kind IN ('news', 'api', 'ir', 'social'))
);

CREATE TABLE studio_ownership (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid NOT NULL REFERENCES studios (id),
  publisher_id uuid NOT NULL REFERENCES publishers (id),
  start_date date,
  end_date date,
  source_id uuid REFERENCES sources (id)
);

CREATE TABLE eras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid NOT NULL REFERENCES studios (id),
  name text NOT NULL,
  start_date date,
  end_date date
);

CREATE TABLE people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  studio_id uuid NOT NULL REFERENCES studios (id),
  publisher_id uuid REFERENCES publishers (id),
  co_developers text[] NOT NULL DEFAULT '{}',
  platforms text[] NOT NULL DEFAULT '{}',
  genre text,
  igdb_id integer,
  steam_app_id integer,
  opencritic_id integer,
  dev_start date,
  release_date date,
  release_window text,
  phase text NOT NULL CHECK (
    phase IN (
      'announced',
      'in_development',
      'final_year',
      'launch_window',
      'post_launch',
      'locked',
      'cancelled'
    )
  ),
  cover_url text,
  -- DLC and expansions: kept for the studio's record but never scored, graded or listed.
  is_dlc boolean NOT NULL DEFAULT false,
  -- For DLC: the full game whose page lists it, and a short overview shown there.
  parent_game_id uuid REFERENCES games (id),
  dlc_overview text
);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES people (id),
  studio_id uuid REFERENCES studios (id),
  game_id uuid REFERENCES games (id),
  title text NOT NULL,
  start_date date,
  end_date date,
  source_id uuid REFERENCES sources (id)
);

CREATE TABLE events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  game_id uuid REFERENCES games (id),
  studio_id uuid REFERENCES studios (id),
  person_ids uuid[] NOT NULL DEFAULT '{}',
  date date,
  date_precision text NOT NULL DEFAULT 'day' CHECK (date_precision IN ('day', 'month', 'year')),
  headline text NOT NULL,
  summary text,
  status text NOT NULL CHECK (status IN ('confirmed', 'unconfirmed')),
  confidence numeric,
  impact numeric
);

CREATE TABLE event_sources (
  event_id uuid NOT NULL REFERENCES events (id),
  source_id uuid NOT NULL REFERENCES sources (id),
  PRIMARY KEY (event_id, source_id)
);

CREATE TABLE metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES games (id),
  metric text NOT NULL CHECK (
    metric IN (
      'steam_peak',
      'owner_review_pct',
      'critic_avg',
      'units_sold',
      'twitch_viewers',
      'yt_views',
      'followers'
    )
  ),
  value numeric NOT NULL,
  as_of date,
  source_id uuid REFERENCES sources (id)
);

CREATE TABLE weight_versions (
  id text PRIMARY KEY,
  effective_date date NOT NULL,
  weights jsonb NOT NULL,
  note text
);

CREATE TABLE score_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES games (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL CHECK (kind IN ('scheduled', 'trigger', 'correction', 'launch', 'lock')),
  flop_risk numeric,
  success_score numeric,
  live_risk numeric,
  band text,
  change_note text,
  is_official_prediction boolean NOT NULL DEFAULT false,
  weight_version_id text REFERENCES weight_versions (id)
);

CREATE TABLE signal_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_id uuid NOT NULL REFERENCES score_snapshots (id),
  signal text NOT NULL,
  value numeric NOT NULL CHECK (value >= 0 AND value <= 10),
  reason text,
  source_ids uuid[] NOT NULL DEFAULT '{}',
  UNIQUE (snapshot_id, signal)
);

CREATE TABLE studio_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid NOT NULL REFERENCES studios (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  success_score numeric,
  studio_flop_risk numeric,
  low_sample boolean NOT NULL
);

CREATE TABLE badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('game', 'studio')),
  entity_id uuid NOT NULL,
  badge text NOT NULL,
  earned_at timestamptz,
  ended_at timestamptz,
  event_id uuid REFERENCES events (id)
);

CREATE TABLE articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  type text,
  game_id uuid REFERENCES games (id),
  studio_id uuid REFERENCES studios (id),
  body text,
  last_updated timestamptz,
  update_log jsonb
);

CREATE TABLE corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_id uuid REFERENCES score_snapshots (id),
  entity text,
  what_changed text,
  reason text,
  ref text UNIQUE,
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE page_views (
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  day date NOT NULL,
  views integer NOT NULL DEFAULT 0,
  PRIMARY KEY (entity_type, entity_id, day)
);

CREATE TABLE studio_headcount (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid NOT NULL REFERENCES studios (id),
  as_of date,
  value numeric,
  label text NOT NULL,
  source_id uuid REFERENCES sources (id)
);

CREATE INDEX games_studio_idx ON games (studio_id);
CREATE INDEX events_game_idx ON events (game_id);
CREATE INDEX events_studio_idx ON events (studio_id);
CREATE INDEX events_date_idx ON events (date);
CREATE INDEX snapshots_game_idx ON score_snapshots (game_id, created_at);
CREATE INDEX metrics_game_idx ON metrics (game_id);

CREATE OR REPLACE FUNCTION forbid_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER score_snapshots_append_only
  BEFORE UPDATE OR DELETE ON score_snapshots
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

CREATE TRIGGER signal_scores_append_only
  BEFORE UPDATE OR DELETE ON signal_scores
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

CREATE TRIGGER studio_scores_append_only
  BEFORE UPDATE OR DELETE ON studio_scores
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

CREATE TABLE award_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_kind text NOT NULL CHECK (period_kind IN ('season', 'year')),
  period_key text NOT NULL,
  category text NOT NULL CHECK (category IN ('biggest_flop', 'safest_bet')),
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (period_kind, period_key, category)
);

CREATE TABLE award_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_kind text NOT NULL CHECK (period_kind IN ('season', 'year')),
  period_key text NOT NULL,
  category text NOT NULL CHECK (category IN ('biggest_flop', 'safest_bet')),
  slug text,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX award_changes_period_idx ON award_changes (period_kind, period_key, category, created_at);

CREATE TABLE ingest_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  finished_at timestamptz NOT NULL,
  window_since date NOT NULL,
  window_until date NOT NULL,
  feeds_returned integer NOT NULL,
  headlines_read integer NOT NULL,
  events_kept integer NOT NULL,
  events_unconfirmed integer NOT NULL,
  scores_moved integer NOT NULL,
  corrections integer NOT NULL
);

CREATE TABLE ingest_schedule (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  next_run_at timestamptz NOT NULL
);
