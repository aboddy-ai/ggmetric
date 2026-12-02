-- GGMetric seed snapshot: schema + seed data (public game/studio data, no secrets).
-- Generated 2026-12-01 with pg_dump from npm run db:reset. Load into an empty database.
--
-- PostgreSQL database dump
--

\restrict SJsolwEWIkGXSa2UwL96UwQVLU2OdR4yVgMpzck8oM2A7PPbt4NlahYOkMscD9d

-- Dumped from database version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


--
-- Name: forbid_mutation(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.forbid_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: articles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.articles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    type text,
    game_id uuid,
    studio_id uuid,
    body text,
    last_updated timestamp with time zone,
    update_log jsonb
);


--
-- Name: award_changes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.award_changes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    period_kind text NOT NULL,
    period_key text NOT NULL,
    category text NOT NULL,
    slug text,
    payload jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT award_changes_category_check CHECK ((category = ANY (ARRAY['biggest_flop'::text, 'safest_bet'::text]))),
    CONSTRAINT award_changes_period_kind_check CHECK ((period_kind = ANY (ARRAY['season'::text, 'year'::text])))
);


--
-- Name: award_snapshots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.award_snapshots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    period_kind text NOT NULL,
    period_key text NOT NULL,
    category text NOT NULL,
    payload jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT award_snapshots_category_check CHECK ((category = ANY (ARRAY['biggest_flop'::text, 'safest_bet'::text]))),
    CONSTRAINT award_snapshots_period_kind_check CHECK ((period_kind = ANY (ARRAY['season'::text, 'year'::text])))
);


--
-- Name: badges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.badges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    badge text NOT NULL,
    earned_at timestamp with time zone,
    ended_at timestamp with time zone,
    event_id uuid,
    CONSTRAINT badges_entity_type_check CHECK ((entity_type = ANY (ARRAY['game'::text, 'studio'::text])))
);


--
-- Name: corrections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.corrections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    snapshot_id uuid,
    entity text,
    what_changed text,
    reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: eras; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eras (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    studio_id uuid NOT NULL,
    name text NOT NULL,
    start_date date,
    end_date date
);


--
-- Name: event_sources; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_sources (
    event_id uuid NOT NULL,
    source_id uuid NOT NULL
);


--
-- Name: events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    type text NOT NULL,
    game_id uuid,
    studio_id uuid,
    person_ids uuid[] DEFAULT '{}'::uuid[] NOT NULL,
    date date,
    date_precision text DEFAULT 'day'::text NOT NULL,
    headline text NOT NULL,
    summary text,
    status text NOT NULL,
    confidence numeric,
    impact numeric,
    CONSTRAINT events_date_precision_check CHECK ((date_precision = ANY (ARRAY['day'::text, 'month'::text, 'year'::text]))),
    CONSTRAINT events_status_check CHECK ((status = ANY (ARRAY['confirmed'::text, 'unconfirmed'::text])))
);


--
-- Name: games; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.games (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    title text NOT NULL,
    studio_id uuid NOT NULL,
    publisher_id uuid,
    co_developers text[] DEFAULT '{}'::text[] NOT NULL,
    platforms text[] DEFAULT '{}'::text[] NOT NULL,
    genre text,
    igdb_id integer,
    steam_app_id integer,
    opencritic_id integer,
    dev_start date,
    release_date date,
    release_window text,
    phase text NOT NULL,
    cover_url text,
    CONSTRAINT games_phase_check CHECK ((phase = ANY (ARRAY['announced'::text, 'in_development'::text, 'final_year'::text, 'launch_window'::text, 'post_launch'::text, 'locked'::text, 'cancelled'::text])))
);


--
-- Name: ingest_runs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ingest_runs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    finished_at timestamp with time zone NOT NULL,
    window_since date NOT NULL,
    window_until date NOT NULL,
    feeds_returned integer NOT NULL,
    headlines_read integer NOT NULL,
    events_kept integer NOT NULL,
    events_unconfirmed integer NOT NULL,
    scores_moved integer NOT NULL,
    corrections integer NOT NULL
);


--
-- Name: ingest_schedule; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ingest_schedule (
    id integer DEFAULT 1 NOT NULL,
    next_run_at timestamp with time zone NOT NULL,
    CONSTRAINT ingest_schedule_id_check CHECK ((id = 1))
);


--
-- Name: metrics; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.metrics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    game_id uuid NOT NULL,
    metric text NOT NULL,
    value numeric NOT NULL,
    as_of date,
    source_id uuid,
    CONSTRAINT metrics_metric_check CHECK ((metric = ANY (ARRAY['steam_peak'::text, 'owner_review_pct'::text, 'critic_avg'::text, 'units_sold'::text, 'twitch_viewers'::text, 'yt_views'::text, 'followers'::text])))
);


--
-- Name: page_views; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.page_views (
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    day date NOT NULL,
    views integer DEFAULT 0 NOT NULL
);


--
-- Name: people; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.people (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL
);


--
-- Name: publishers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.publishers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    igdb_id integer
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    person_id uuid NOT NULL,
    studio_id uuid,
    game_id uuid,
    title text NOT NULL,
    start_date date,
    end_date date,
    source_id uuid
);


--
-- Name: score_snapshots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.score_snapshots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    game_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    kind text NOT NULL,
    flop_risk numeric,
    success_score numeric,
    live_risk numeric,
    band text,
    change_note text,
    is_official_prediction boolean DEFAULT false NOT NULL,
    weight_version_id text,
    CONSTRAINT score_snapshots_kind_check CHECK ((kind = ANY (ARRAY['scheduled'::text, 'trigger'::text, 'correction'::text, 'launch'::text, 'lock'::text])))
);


--
-- Name: signal_scores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.signal_scores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    snapshot_id uuid NOT NULL,
    signal text NOT NULL,
    value numeric NOT NULL,
    reason text,
    source_ids uuid[] DEFAULT '{}'::uuid[] NOT NULL,
    CONSTRAINT signal_scores_value_check CHECK (((value >= (0)::numeric) AND (value <= (10)::numeric)))
);


--
-- Name: sources; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sources (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    url text,
    outlet text,
    title text,
    published_at timestamp with time zone,
    fetched_at timestamp with time zone,
    kind text NOT NULL,
    CONSTRAINT sources_kind_check CHECK ((kind = ANY (ARRAY['news'::text, 'api'::text, 'ir'::text, 'social'::text])))
);


--
-- Name: studio_headcount; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.studio_headcount (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    studio_id uuid NOT NULL,
    as_of date,
    value numeric,
    label text NOT NULL,
    source_id uuid
);


--
-- Name: studio_ownership; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.studio_ownership (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    studio_id uuid NOT NULL,
    publisher_id uuid NOT NULL,
    start_date date,
    end_date date,
    source_id uuid
);


--
-- Name: studio_scores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.studio_scores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    studio_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    success_score numeric,
    studio_flop_risk numeric,
    low_sample boolean NOT NULL
);


--
-- Name: studios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.studios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    location text,
    founded date,
    closed date,
    current_owner_id uuid,
    igdb_id integer,
    logo_url text
);


--
-- Name: weight_versions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.weight_versions (
    id text NOT NULL,
    effective_date date NOT NULL,
    weights jsonb NOT NULL,
    note text
);


--
-- Data for Name: articles; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: award_changes; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: award_snapshots; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: badges; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: corrections; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: eras; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.eras VALUES
	('6c274ea1-8928-4a0a-b86d-4e420f44a2eb', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'Before the EA acquisition', '1995-01-01', '2007-01-01'),
	('390b0601-1cdb-4d0d-a334-3dc3abd9b936', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'EA ownership', '2007-01-01', '2026-10-21'),
	('1e4c5dd3-26d7-4c34-a0f2-2daf54f7b1fe', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'Closed', '2026-10-21', NULL),
	('35bbeac2-7eba-4644-aceb-623bc84a9418', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'Zipline Studios', '2010-01-01', '2012-01-01'),
	('c57c0444-498b-45b9-9084-f00a1e8fc80c', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'Black Tusk', '2012-01-01', '2015-01-01'),
	('81538ff4-fc9d-4cc1-8adc-7325aebbbb78', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'The Coalition', '2015-01-01', NULL),
	('4b8917a7-bbcb-439e-94fc-d6572f0bb612', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'Before Sony Interactive Entertainment', '1991-01-01', '2022-01-01'),
	('b33ddc46-b2c5-4e8a-b433-9ed89c458700', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'Sony Interactive Entertainment', '2022-01-01', NULL),
	('26d94e62-c486-49e5-83f8-b81e39117682', '3688634e-2946-4c08-8cd7-53b72cf2fd74', 'Before Activision', '2002-01-01', '2003-01-01'),
	('389d2cd9-e578-4c48-af68-3456b4fb72d0', '3688634e-2946-4c08-8cd7-53b72cf2fd74', 'Activision', '2003-01-01', '2023-10-01'),
	('f8a5465f-99d1-4830-8f8e-410bbaf6d7a1', '3688634e-2946-4c08-8cd7-53b72cf2fd74', 'Microsoft via Activision Blizzard', '2023-10-01', NULL),
	('5d58ef32-f613-4f8d-b16f-5963e183e19a', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'Before Sony Interactive Entertainment', '1994-01-01', '2019-01-01'),
	('4e09def5-d750-4385-a11e-0cc5eb0fc75e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'Sony Interactive Entertainment', '2019-01-01', NULL),
	('e944b831-3e43-4934-bad4-3fb4d4966fe1', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'Before Microsoft / Xbox Game Studios', '2010-01-01', '2018-01-01'),
	('7552c513-88af-4bcf-a77d-ddae6fc4acf9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'Microsoft / Xbox Game Studios', '2018-01-01', NULL),
	('bda09834-71a0-42ae-94ae-e0ff4f6ba5fd', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'DMA Design', '1988-01-01', '1999-01-01'),
	('0aa037ac-0ab7-41a4-85aa-b5b46dcd8edb', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'Take-Two Interactive', '1999-01-01', NULL),
	('c87923ef-13c6-4c33-8952-bda232ee40ba', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'Before Sony Interactive Entertainment', '1997-01-01', '2011-01-01'),
	('cdb1357a-4370-4712-8dd4-0c6938654d1f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'Sony Interactive Entertainment', '2011-01-01', NULL);


--
-- Data for Name: event_sources; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.event_sources VALUES
	('2d289acb-c529-4c07-8f1d-f12dc66b0791', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('6ba76920-625e-4891-8f4b-326629c727d8', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('5edaf7e3-7351-4397-ae55-b95f687c4d22', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('af6a3afc-f262-4b82-a455-cbcfd5d2fd41', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('a2af10b9-fb23-46e0-8ba1-e2c129c84fd7', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('104ad209-4598-4145-8920-917c30bf134c', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('8233d3a0-3ec2-47c5-9d42-43fd23119db3', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('fc6c189e-db68-4bf1-9e00-41fa550e1fb6', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('cb952f94-9940-4eea-b59d-b14ee494363f', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('e23e777f-6d7c-4339-9e6a-28d0ad84dd62', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('ba308225-cfca-4dbb-bc5e-d71598aeb9a2', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('b9414ec8-e8c7-441d-98a7-33752ebd6197', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('b9414ec8-e8c7-441d-98a7-33752ebd6197', '2d8490e5-b5fa-444c-8adc-2c1c14c79004'),
	('d098f814-5c90-4b53-9eeb-c2440efbfd71', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('d098f814-5c90-4b53-9eeb-c2440efbfd71', '6fd666ee-ff9f-46f7-b417-438171561b1d'),
	('a182b8e7-abef-4de6-bbaa-5703eee922bd', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('c3b67732-ea24-45a0-af9e-99e98f4e0eef', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('c3b67732-ea24-45a0-af9e-99e98f4e0eef', '2d8490e5-b5fa-444c-8adc-2c1c14c79004'),
	('29f2eb11-2990-43f7-a74b-a5d02f4aa186', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('29f2eb11-2990-43f7-a74b-a5d02f4aa186', '6fd666ee-ff9f-46f7-b417-438171561b1d'),
	('b60f9152-63cb-4c04-972e-8659042a2453', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('b60f9152-63cb-4c04-972e-8659042a2453', '858abc8c-a4e5-4eda-88c5-ef863fe6498b'),
	('b60f9152-63cb-4c04-972e-8659042a2453', 'b91c70b4-459e-48e7-96c0-33d5123d2282'),
	('566d6a72-2a59-466b-9fb8-329bc6486001', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('566d6a72-2a59-466b-9fb8-329bc6486001', '858abc8c-a4e5-4eda-88c5-ef863fe6498b'),
	('566d6a72-2a59-466b-9fb8-329bc6486001', 'b91c70b4-459e-48e7-96c0-33d5123d2282'),
	('43680f6f-4201-47cf-be95-92eecc2fc4e8', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('43680f6f-4201-47cf-be95-92eecc2fc4e8', '858abc8c-a4e5-4eda-88c5-ef863fe6498b'),
	('43680f6f-4201-47cf-be95-92eecc2fc4e8', 'b91c70b4-459e-48e7-96c0-33d5123d2282'),
	('1bfd9517-5cd9-4b2f-974d-5b4638e67bb9', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('1bfd9517-5cd9-4b2f-974d-5b4638e67bb9', '858abc8c-a4e5-4eda-88c5-ef863fe6498b'),
	('1bfd9517-5cd9-4b2f-974d-5b4638e67bb9', 'b91c70b4-459e-48e7-96c0-33d5123d2282'),
	('d6d05a99-7360-40e8-b684-1af77109a7aa', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('d6d05a99-7360-40e8-b684-1af77109a7aa', '858abc8c-a4e5-4eda-88c5-ef863fe6498b'),
	('d6d05a99-7360-40e8-b684-1af77109a7aa', 'b91c70b4-459e-48e7-96c0-33d5123d2282'),
	('a169d699-6f64-4f19-bbcc-a99ede29e2c4', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('2decedf8-a457-4880-825b-9ea9f26c93a9', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('dfd04fcc-762a-457d-a362-084af21a7cb3', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('52bbd379-8234-4e7c-9083-4a76f863748e', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('c4fdde8c-0f2c-46c2-955e-b9c0cb0a7cc0', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('95266e93-87d4-4497-9cdf-ddbc45644c0c', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('95266e93-87d4-4497-9cdf-ddbc45644c0c', '51337c90-5572-437d-ab0f-1ca4e97dfda2'),
	('95266e93-87d4-4497-9cdf-ddbc45644c0c', 'd57b4913-fd63-4c8c-91c5-d93e917fa1d2'),
	('eb93966f-f671-4581-9c26-12169416b196', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('eb93966f-f671-4581-9c26-12169416b196', '7b340bb7-2112-4246-b58a-0b6a189c0f7b'),
	('eb93966f-f671-4581-9c26-12169416b196', '5d3a528d-67cc-45c2-a36d-192c640ed1b9'),
	('eb93966f-f671-4581-9c26-12169416b196', '584903d8-89ca-448f-b0e6-1c0b881e4df7'),
	('eb93966f-f671-4581-9c26-12169416b196', '5ae16c29-b5ea-4ce9-bb89-d3f9ac64fda1'),
	('eb93966f-f671-4581-9c26-12169416b196', 'd9efac72-ab99-4bb6-9f6b-d6cdb99a2b3c'),
	('eb93966f-f671-4581-9c26-12169416b196', '2bfd0438-de43-40a7-b5be-515d170520b3'),
	('eb93966f-f671-4581-9c26-12169416b196', 'e007478d-f8d0-485a-960d-1f7952894de6'),
	('eb93966f-f671-4581-9c26-12169416b196', '1db3b8f8-c860-436a-90e5-7e66710ab5b8'),
	('eb93966f-f671-4581-9c26-12169416b196', '17087a86-3c53-46f6-b869-c3c93fb513cb'),
	('eb93966f-f671-4581-9c26-12169416b196', 'a9a1db15-af9d-48a5-846f-5b779f45f5b7'),
	('eb93966f-f671-4581-9c26-12169416b196', '4fcd1f4d-1346-45a7-b8d5-64c9c2544fdd'),
	('eb93966f-f671-4581-9c26-12169416b196', '4633891f-5bec-4739-87d8-ebec0f8e66a6'),
	('eb93966f-f671-4581-9c26-12169416b196', '593ea035-c3fd-4ef8-9fa9-6f96570a2a22'),
	('eb93966f-f671-4581-9c26-12169416b196', '3c0f2325-17cb-4bba-8746-ab4a2aa8da85'),
	('d210d9b4-002f-4049-bfca-acc54c2e62eb', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('219e7267-3fde-49da-846e-8014e0be6158', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('5ddc5b30-8fd1-48d9-b2f8-e672ae51b06f', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('9acf8543-e4e1-46a9-9f40-2a7f4ba64d4a', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('218f8159-2dcf-4f90-9c13-66fd4a0cda7e', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('0414d653-7da0-43b4-b51c-7e5dd8a4b8dc', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('86d378a4-1778-429b-8915-815ce74ab5e7', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('e57a032a-eefb-45d4-bcc9-56a9256c1f33', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('14ffd2f6-dac3-42d6-9972-a15e0c5dd072', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('50c36cd5-e1cc-4153-b3bd-317853da9733', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('eedc91d2-9392-4354-9ca2-1fafaf14c1d8', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('6c56ddb5-f34a-4219-addb-39081668bc4a', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('9909c8af-9843-4a56-82e7-dbd5a8d372c9', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '70c29b35-7068-4ef6-88a2-e0007d82b8b9'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '1a19cc4e-4977-4d3d-bca5-8df592d46543'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '96572498-f2b7-4906-8dea-d393418899d1'),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'b3de5ada-014c-4442-8a04-f447aa8edded'),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'd2d55a80-0b7a-4f69-9911-3027b5c6bcb3'),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'c0b60c20-c86b-404c-bb62-a12265799049'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '5b5bd62f-2617-4d54-afba-fb241cc88d46'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '4c7300f4-a49d-4b7c-8271-1b60b4ac0ea4'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '63ecacbb-03df-4dab-a61e-8aeeda6d6364'),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'ba700ef4-f9fa-45ed-8953-4d996890e3d6'),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'd584ec87-b07f-4c9f-99ec-bc3e863c652d'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '6747f73f-7c9b-4443-8e99-47438125e12f'),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'f998c819-41ea-4422-b0b6-9a343e5bfdf4'),
	('9c915691-0029-4069-a429-d3f9cd81460e', '881da6cf-54de-4d78-b6b0-bd3d9e1c8b2f'),
	('0f2a94c7-e858-418b-9361-0174e7a8f188', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('f7033483-7113-4b19-a21a-94f65f61ea1d', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('dfd50087-e1fa-4537-a84d-dc5d73320f83', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('89853c0b-c536-4139-b393-c5028de5daf1', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('26593b80-104b-4b11-bf79-32fbdd171d7f', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('137cf404-0596-472a-9e20-26990a673a8c', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('63f1d5b3-620e-4768-83d6-5dfbdc186b2e', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('9859cc8b-4a18-4fe6-b042-978f8844ca79', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('cdb67576-7d3a-4aaa-a785-9aadf11ca434', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('6d66467b-244c-451f-8a1a-defe3c34b5f8', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('b711ef70-5526-4cfa-a699-c936360336bc', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('8abd4a4b-b12a-4ab4-ae08-96885d0bc9fc', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('bfaa170e-f373-4241-bfce-cb9cde5bb20a', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', 'e3e8d440-56f7-42b3-9fdd-9742fd05592d'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', 'd456d9a2-16d6-43f0-af69-a9a44642f482'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '585ccc58-1f27-44dc-b2af-5fbee239a635'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '856db65f-e08b-4e29-a5b0-701a84563325'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', 'ad9e68e4-652d-405e-8b2f-20c4062fd92e'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '77d77752-6cdb-4acf-91de-225c9123fa35'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', 'bbf62081-f308-45ac-a383-d78dc623fb3f'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '4c352577-5b23-4206-8d06-3139a0c40716'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', 'bb60288b-cd5d-48b7-92c9-28561ec69214'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '19010c00-c2f9-45e5-bae8-2d73fd227fa8'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '96f4083e-fcdf-4b5e-922d-a92c37aca0f3'),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', '3cd75525-e0ef-41ab-9b9a-8a2a8e490688'),
	('ec49ad51-932f-419b-bc12-01c6538b8d26', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('20b3cea2-679c-49d5-adbc-09832b14048f', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('e5f9c196-1f59-42c7-9dc3-8b1c08f8f8fa', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('c98ff657-195d-4bea-8bdf-051e819201f0', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('9d5c8866-7cbe-4a04-8df6-b9de294c8c31', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('f1478d3c-9efa-42b3-93d7-6da9d81263f7', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('377a23ad-71f3-4b97-83f8-9e7ce0ca16ff', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('f5741bbb-2c96-40f3-97de-dc4e18a1ae9f', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('69db42c9-f403-4292-a9a9-94280324a377', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('f1161a0c-fdde-40b6-8f0e-e5e18c141ab2', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('a3a2f26a-3e69-4f48-af4e-7c9cb8e159fd', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '2107d776-ff4a-4326-aed8-259db779920d'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '079a64fe-81fa-4b73-ac13-7d282e6087bd'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '497bb0b1-3ae2-4409-97dd-c6cb92cd3a55'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', 'b1f3b0f0-8324-4718-8211-be9fb90bd180'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '2467f4e0-d052-4917-b2c3-bfead9856a58'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '2f210c5e-01d1-403d-8107-f99e505991ec'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '8223c8a9-b84b-42aa-b594-98c369feba7e'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '7a335b16-e1db-4fbb-a393-d69578bbdfcc'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', 'ea966bb8-0fd6-4d1e-b787-6b3a5ad14f5d'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '66a34ff1-98a3-4a22-aa0a-ab226f083d8e'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', 'd2e98dfc-464d-4c7b-aa1c-4bdafbf85f58'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '06ecb637-a479-4899-bd72-515c1a80599b'),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', '521dcf1f-e280-4acd-beef-bd338b3a45f2'),
	('0a4296f6-61c2-4941-a66d-43211352dceb', '2107d776-ff4a-4326-aed8-259db779920d'),
	('9e7d75d5-0e8c-401e-99e1-b9cad15caf22', '2107d776-ff4a-4326-aed8-259db779920d'),
	('07353fd1-7aeb-4958-9b7a-34529b6b9ba1', '2107d776-ff4a-4326-aed8-259db779920d'),
	('da472760-8c4e-46f6-8bae-27c4d6d34b8a', '2107d776-ff4a-4326-aed8-259db779920d'),
	('62da4172-5b19-4cbd-9a4e-926ced69bb20', '2107d776-ff4a-4326-aed8-259db779920d'),
	('afa725d2-4d7e-4209-9dc7-43eab4432be8', '2107d776-ff4a-4326-aed8-259db779920d'),
	('863eefcc-1123-4d1e-be16-ce9b0ea81f3e', '2107d776-ff4a-4326-aed8-259db779920d'),
	('60cc6c2c-8ce5-4ec9-bdf3-109349967da0', '2107d776-ff4a-4326-aed8-259db779920d'),
	('1bbf9ac6-498a-40d0-a781-86b46628148d', '2107d776-ff4a-4326-aed8-259db779920d'),
	('c9bfca40-eb86-4663-ac5d-873cc9a5bbe0', '2107d776-ff4a-4326-aed8-259db779920d'),
	('caf03b89-7f62-4d02-a601-324d46af512b', '2107d776-ff4a-4326-aed8-259db779920d'),
	('9a6ac3da-6ab8-4006-baa4-b37006a7f923', '2107d776-ff4a-4326-aed8-259db779920d'),
	('20db8f7d-1592-4fc1-975c-a50b90c3e387', '2107d776-ff4a-4326-aed8-259db779920d'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '43611d94-cffa-48e0-85a8-c30e4b29603f'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '7930bc02-0619-4536-9f0b-c231d41d7b85'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '7fbb60e1-b8d9-47c6-8442-e4ab4f57e13e'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '28f06fe3-1463-424e-8f6a-eaddfb219a1f'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '69b8f4ed-de23-4a1d-83bc-2a42a49c7786'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '3e4936aa-4228-475e-aaf2-5446a8e54874'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '77aa6149-4118-46a9-a1aa-4b7cea902592'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', 'bfd856da-b8e2-4597-aa65-844dcdd9b07c'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', 'd0fd94dd-b4a5-4cf3-8a23-7b7458770f9e'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '31d7cdff-0df9-4f1f-adea-87c20e43c645'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', '3aafbdc3-ed47-48b2-a120-26a2cc67dcb3'),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', 'c6d7de3f-7c8a-487e-bc33-d5f47257fa18'),
	('09149aaa-b8e3-4341-8b30-7d8c9735639c', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('457f7f5c-5fb2-4f43-8980-4756920284fc', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('60aac16d-f38f-4bd6-aaad-c7908a43abc2', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('a9ea7c5f-0841-47cc-9ef8-794bac43b66e', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('7d92ce74-ebba-4d37-b631-ea1840927b1f', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('a6369861-e0ee-4241-ac60-6017bfd6fcc1', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('538525fa-19a3-47e2-b8a9-f286eac57317', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('b3a2387d-5d2e-41cf-8144-ae36c69a579b', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('d4c4d674-ad64-42de-9570-0bc6c5688ea9', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('6ae02be3-4a30-4ab1-a429-e17d3ef6cf29', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('a7c829d6-2cd8-4ba4-bafa-328ce1602c9f', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'c1f82da6-194f-4768-a242-ab3bb364c2f8'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '5e7c689c-f7e5-403b-83cc-ae4ff1f1d2e7'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'b69abeae-14d4-4331-923b-fe44f98e9370'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'bb3519e1-8633-453a-9de1-ad845b175cbe'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'f3fb8ed9-192c-4256-a7f9-5edc7ec7d899'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '4a910d5f-56f2-4181-ba8f-31c59b19db77'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'b57d21bd-4a99-4124-852d-da0f3f64fdb2'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '64d43195-dbef-47f8-bdea-bf300cd92094'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '2f211dd9-95e4-4a14-9e0f-e85dd4bf1c1f'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'cc75b8e0-d640-4120-8d67-62e2a2aa8c97'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '8c821f11-86fb-4f37-b2b2-9e704d656d08'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'c5e7429d-2785-4385-99f6-d77b5545fd31'),
	('92122e9a-e918-40f3-898c-1c35daeebd42', '1563c6e7-bc62-4cc0-b6e6-b5b0237bfe14'),
	('7eb12090-a99b-44d4-9c27-13885b5ebf71', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('5f56f21a-7d97-4a12-a230-c30faf42af07', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('ecd027ab-5c46-4a60-899f-eb8393114db6', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('7d4610b7-e26a-4800-b43d-7ff8ae3d1fa8', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('feeb4942-e126-4578-b27f-831c3ec35586', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('3f0a9734-96c1-4107-b13a-0c7a651e02b0', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('d8442f24-d40d-413f-8b5e-9c9c90f801e3', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('e1f64705-f060-4165-b8c7-828a6ba0adcc', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('5be3fad1-52da-4416-a4d4-c852004a2e73', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('14f6a236-6f35-4ce5-9bcd-8d443b8dc9f4', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('d0b30f41-3887-4072-8257-254a3666a007', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('e85dce4e-b2d4-4ef4-9ff8-ab6138551b27', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('60f11fc0-c21a-4213-9d06-fa2e730bd5b0', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0');
INSERT INTO public.event_sources VALUES
	('60f11fc0-c21a-4213-9d06-fa2e730bd5b0', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('5ca32051-d50a-4a8f-97ce-c33ff53c6dde', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('7b31eb71-723f-44b1-ad0e-67433931c19b', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('7b31eb71-723f-44b1-ad0e-67433931c19b', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('bd776fd7-3a30-46f7-989b-3ee35813facf', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('1b15ffc8-8fe0-41d9-8af9-35c3fd567bd8', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('1b15ffc8-8fe0-41d9-8af9-35c3fd567bd8', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('265e6785-3d3b-4830-898f-0c96c1503493', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('02b22a36-41fb-469c-a563-d30ed4600102', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('02b22a36-41fb-469c-a563-d30ed4600102', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('c5f9ba18-1be6-44e3-ba76-4af627327337', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('aedaa3c2-2841-4546-98ee-dbe67f21d3af', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('aedaa3c2-2841-4546-98ee-dbe67f21d3af', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('e245edf4-ef06-4494-963c-ce42248fae1e', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('0e15e21b-3d30-4968-a152-1f579afe9571', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('0e15e21b-3d30-4968-a152-1f579afe9571', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('83696ef9-a4f8-42b6-8b82-544261c84aa8', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('40524e1b-a877-4789-87a0-64b937a608b2', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('40524e1b-a877-4789-87a0-64b937a608b2', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('40bb31a0-51b8-4978-baca-2af8ee0283dd', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('0d16febf-7fed-46f0-9a8f-15aaf5dae616', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('0d16febf-7fed-46f0-9a8f-15aaf5dae616', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('7a3c3290-9c8c-4d9f-80a6-3f944af34c46', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('19038d28-d783-430e-a8cb-a7c432a3e338', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('19038d28-d783-430e-a8cb-a7c432a3e338', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('0fb8144e-23b6-4cbc-bf3b-2cf2f1b34e39', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('3ec801b5-0ed5-417f-9d62-08599ec681c5', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('3ec801b5-0ed5-417f-9d62-08599ec681c5', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('ab7e6e03-c7c1-4730-828c-e1dc939e10f8', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('8cd250fb-ead5-4343-966a-b18ea0477b38', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('8cd250fb-ead5-4343-966a-b18ea0477b38', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('de93b285-f4cb-48d7-8937-76028dc81b97', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('e0eca412-383a-4b14-96cf-bf9235de59e7', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('e0eca412-383a-4b14-96cf-bf9235de59e7', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('ae419e10-3d56-4f1d-8026-934ef9a8cdc6', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('ae419e10-3d56-4f1d-8026-934ef9a8cdc6', '7dc84b52-fc55-4727-99aa-fb2fe59d429d'),
	('2912cf35-df18-4a6b-a980-87178758e591', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('2912cf35-df18-4a6b-a980-87178758e591', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('4540eabe-9668-4f96-b8e2-5a58a7baef6b', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('4540eabe-9668-4f96-b8e2-5a58a7baef6b', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('fb0b62ad-453f-4336-ba76-76bc95aa7c26', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('fb0b62ad-453f-4336-ba76-76bc95aa7c26', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('0f64e9a1-54b4-49b4-946e-883a654098f4', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('0f64e9a1-54b4-49b4-946e-883a654098f4', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('bf92816d-631e-4592-8da8-484507f7e92f', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('bf92816d-631e-4592-8da8-484507f7e92f', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('6ec2e1ee-0cee-45dc-98f2-388cd543795d', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('da9ebd03-d58f-4a07-a7c5-d6e53ea9c178', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('da9ebd03-d58f-4a07-a7c5-d6e53ea9c178', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('762e4582-7eef-4b0c-a689-e9bee0de54e7', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('7fac5aa5-cd57-4c09-b684-8aa0301ac085', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('7fac5aa5-cd57-4c09-b684-8aa0301ac085', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('a3e3ab9c-5227-49c9-8b54-760eb1e59125', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('33158cc2-50cc-46c6-954a-4c9421950d84', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('33158cc2-50cc-46c6-954a-4c9421950d84', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('ed638dd8-aa4d-4cb0-aed7-a5215533d2ad', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('5cb3800e-9f5b-4c8e-9e6a-7eee6d34de22', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('5cb3800e-9f5b-4c8e-9e6a-7eee6d34de22', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('3a1eecaf-e046-4a98-a8cc-6a1c048f7600', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('2cc06b7b-8d37-4f2f-920d-d830c9de082d', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('2cc06b7b-8d37-4f2f-920d-d830c9de082d', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('ca357563-2fcd-4cba-82d2-469bad8f552e', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('3ba67026-9b1b-4b68-b8e8-92f6113e64c7', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('3ba67026-9b1b-4b68-b8e8-92f6113e64c7', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('b31bfff1-8c90-4252-b0e8-1defe698dfbe', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('b31bfff1-8c90-4252-b0e8-1defe698dfbe', '0030658c-d697-48cb-be36-3883312a3657'),
	('40e810f3-9b21-409e-9b3a-9c43fb153fde', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('40e810f3-9b21-409e-9b3a-9c43fb153fde', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('6d730c37-6dc7-4c08-8a10-3f1039c64a5c', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('6d730c37-6dc7-4c08-8a10-3f1039c64a5c', 'f90e043c-76e0-4d08-921e-973ed93721d1'),
	('67154825-b5a5-440d-8d29-871337bec0e2', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('67154825-b5a5-440d-8d29-871337bec0e2', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('05756158-63d3-4333-baa5-7a7a114d9743', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('05756158-63d3-4333-baa5-7a7a114d9743', 'f6c94545-f627-4618-993a-6dd1d007f21d'),
	('c1cd56bf-7103-4f96-9af9-f7410b00e71e', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('c1cd56bf-7103-4f96-9af9-f7410b00e71e', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('7e1deebb-c913-4816-8cef-2f3321678443', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('7e1deebb-c913-4816-8cef-2f3321678443', 'bba4bc00-8b6c-4c01-a8e0-b1f5f28e9845'),
	('7e1deebb-c913-4816-8cef-2f3321678443', 'a546dccf-108e-4ff0-96a8-bace11a39cf0'),
	('7e1deebb-c913-4816-8cef-2f3321678443', 'f3036751-68ca-4e39-bf2a-6452eb9d3ee9'),
	('7e1deebb-c913-4816-8cef-2f3321678443', 'f58fa92f-136f-451b-8a87-f6af24962d92'),
	('a08eb93f-9e0f-4d8d-b2b4-5fc6dd339064', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('a08eb93f-9e0f-4d8d-b2b4-5fc6dd339064', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('85859afc-74f4-4b34-a82d-1ad80de9e9ed', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('85859afc-74f4-4b34-a82d-1ad80de9e9ed', 'a1f1b9ed-26d1-4cb2-aff6-1020126347d5'),
	('85859afc-74f4-4b34-a82d-1ad80de9e9ed', '433e1474-3478-4b25-90c6-ff058dc4300a'),
	('85859afc-74f4-4b34-a82d-1ad80de9e9ed', '303d07dc-ae7f-40ca-9d64-2ad441d0ac83'),
	('85859afc-74f4-4b34-a82d-1ad80de9e9ed', '9dc14bcf-0595-4f54-a4aa-cb585566c586'),
	('e981aacd-9d9f-4d09-b5f4-a63ad5bee7ac', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('e981aacd-9d9f-4d09-b5f4-a63ad5bee7ac', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('a1abd0c8-bd54-4ba1-bddf-9c44f1dd2c37', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('a1abd0c8-bd54-4ba1-bddf-9c44f1dd2c37', '9a827718-0b7b-4fca-ae5f-db2577747977'),
	('a1abd0c8-bd54-4ba1-bddf-9c44f1dd2c37', 'c64ef2ff-7928-441f-a21a-cbda924474cc'),
	('a1abd0c8-bd54-4ba1-bddf-9c44f1dd2c37', '37542342-9e74-48f9-8ab5-ffe8016b4fd6'),
	('a1abd0c8-bd54-4ba1-bddf-9c44f1dd2c37', '169144cd-e113-4b94-b364-03c340ca885e'),
	('127d5fdb-b99f-4862-b6b0-2fcb2871dd8b', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('127d5fdb-b99f-4862-b6b0-2fcb2871dd8b', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('8b99c493-61c5-459c-b418-eb157ac09e58', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('8b99c493-61c5-459c-b418-eb157ac09e58', '2ba77238-0ce9-40dd-a6b5-63d6c23cea7b'),
	('8b99c493-61c5-459c-b418-eb157ac09e58', '9d9b1f20-5b33-4d6c-9523-de0166f623ad'),
	('8b99c493-61c5-459c-b418-eb157ac09e58', '2814bce6-d180-4d61-b0be-cabc4f64ea2c'),
	('d683035c-839f-4d80-8f2a-ffb8dc3716c8', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('d683035c-839f-4d80-8f2a-ffb8dc3716c8', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('40f54143-b12b-4bb8-b978-95d770380e98', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('40f54143-b12b-4bb8-b978-95d770380e98', '770c7fb8-510e-4770-b811-491a66c40057'),
	('40f54143-b12b-4bb8-b978-95d770380e98', 'd5af0df4-41d6-4620-80e4-3165f9b75b50'),
	('40f54143-b12b-4bb8-b978-95d770380e98', '1a1d10d9-4854-4ba4-8d86-4aeec338be88'),
	('3d2fb04e-9e1b-4cb6-b4d0-6ea6f74c8fda', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('3d2fb04e-9e1b-4cb6-b4d0-6ea6f74c8fda', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('1a375cb8-746f-4db4-932f-ff402acfb9be', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('1a375cb8-746f-4db4-932f-ff402acfb9be', 'cde9bf4d-b806-4f16-b9dc-7d131a7180a5'),
	('1a375cb8-746f-4db4-932f-ff402acfb9be', '3fa99264-aa20-40a1-93db-54ef67a6b096'),
	('1a375cb8-746f-4db4-932f-ff402acfb9be', 'e9dabb78-7858-4f62-943d-474824698f6e'),
	('1a375cb8-746f-4db4-932f-ff402acfb9be', '77197145-58bb-439d-9207-0b96acee3ed3'),
	('8825cbb1-6fa0-47bb-beaa-725fe9a9b0e2', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('8825cbb1-6fa0-47bb-beaa-725fe9a9b0e2', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('7a2b312f-1bac-40d2-89a8-76c377529926', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('7a2b312f-1bac-40d2-89a8-76c377529926', 'b864edeb-b9d2-4c13-a609-101f0a86eaaf'),
	('7a2b312f-1bac-40d2-89a8-76c377529926', '32b71f6e-c027-491b-b997-531bc79ec471'),
	('7a2b312f-1bac-40d2-89a8-76c377529926', '9eb42832-ef6d-4841-a9e1-4c03cd5aa343'),
	('7a2b312f-1bac-40d2-89a8-76c377529926', '2b1f908c-df9a-46f7-82d0-2416e28dcfcd'),
	('5a1f1a22-78ae-49b1-9850-9e378f1bcb8c', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('5a1f1a22-78ae-49b1-9850-9e378f1bcb8c', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('35042983-740e-44a2-87dc-a494bf6a5bb0', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('35042983-740e-44a2-87dc-a494bf6a5bb0', '4c7d68d3-98d3-49b0-b1fd-4210a0ba148e'),
	('35042983-740e-44a2-87dc-a494bf6a5bb0', '007bc795-a7c3-42ef-b66e-9cf50cf9c8c4'),
	('35042983-740e-44a2-87dc-a494bf6a5bb0', '2db418ac-f74d-48c4-8aaf-86239f831abe'),
	('35042983-740e-44a2-87dc-a494bf6a5bb0', 'cf170661-ab7c-4775-a8c8-4a7206d6a656'),
	('2b010a54-90da-43a6-9762-f87e3e0f2507', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('2b010a54-90da-43a6-9762-f87e3e0f2507', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('186a337f-00be-48dd-adcb-bd275addd26d', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('186a337f-00be-48dd-adcb-bd275addd26d', 'b49aa72e-2494-4c41-9e1d-ed4ded116da9'),
	('49611a9e-f6b8-4784-8216-3199245db5cd', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('49611a9e-f6b8-4784-8216-3199245db5cd', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('cdf726f0-32b0-4fe8-8dc7-0f23ccf8db37', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('cdf726f0-32b0-4fe8-8dc7-0f23ccf8db37', '15067275-fde0-4a83-8f5c-1ae0b06f8218'),
	('e81c3953-5818-4fa9-a653-9c90c2ed9050', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('e81c3953-5818-4fa9-a653-9c90c2ed9050', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('51ea3d61-f83b-4101-b9dc-14596004fc2a', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('51ea3d61-f83b-4101-b9dc-14596004fc2a', 'c512d3de-90ea-4256-bcdc-dc7a4cb83997'),
	('51ea3d61-f83b-4101-b9dc-14596004fc2a', '3495b74b-f505-4201-81bf-aaa8885832f1'),
	('e25f81d4-0059-4348-a21f-ebe50607fbb4', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('e25f81d4-0059-4348-a21f-ebe50607fbb4', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('1e2bd46d-8367-4416-9351-00473850e429', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('1e2bd46d-8367-4416-9351-00473850e429', '4e6e66c1-3e52-4905-ab43-d51c685c6a86'),
	('1e2bd46d-8367-4416-9351-00473850e429', '3dd3b887-083f-4d9d-bbd3-e0266f71a866'),
	('8b28fd5c-69b2-435a-9859-93ff87787a0d', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('8b28fd5c-69b2-435a-9859-93ff87787a0d', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('e4f57d40-5033-4bd0-8c37-797154caf527', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('e4f57d40-5033-4bd0-8c37-797154caf527', '503567c5-af99-4f3c-b137-11ffaedbf3e4'),
	('619daf02-3db0-4328-928a-827baaf65d5e', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('619daf02-3db0-4328-928a-827baaf65d5e', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('e4403402-75ae-4d86-93c1-e7f8df34e537', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('e4403402-75ae-4d86-93c1-e7f8df34e537', '100d6758-d25c-4d76-9104-4f9a79f0a6a0'),
	('e4403402-75ae-4d86-93c1-e7f8df34e537', 'f1bd3ebc-1f66-426b-89af-38f8b310a84a'),
	('e4403402-75ae-4d86-93c1-e7f8df34e537', '75d5324a-932e-4808-be71-0a3120b5e6b4'),
	('e4403402-75ae-4d86-93c1-e7f8df34e537', 'fde1a2d5-6b54-43c7-a48c-2849e50532ef'),
	('dbd931d4-a34d-4056-a110-08f10039bcb8', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('dbd931d4-a34d-4056-a110-08f10039bcb8', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('fbb898d8-99f2-45b9-9f04-1323f81d45aa', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('fbb898d8-99f2-45b9-9f04-1323f81d45aa', '73908291-8196-43f9-977a-b9e4812c9fdb'),
	('5b380304-8b15-4cd8-a444-e032160da931', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('5b380304-8b15-4cd8-a444-e032160da931', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('f0e7e86c-8ecc-4c99-9af1-32965acb95cc', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('f0e7e86c-8ecc-4c99-9af1-32965acb95cc', 'ca9e3747-e976-40d3-b299-2f7ae5e0ba43'),
	('f0e7e86c-8ecc-4c99-9af1-32965acb95cc', '9a4cf4e6-34e7-420b-aaa9-9edf1aa988ea'),
	('f0e7e86c-8ecc-4c99-9af1-32965acb95cc', '94ee0646-b4b9-4784-a392-5d5191cd2aad'),
	('f0e7e86c-8ecc-4c99-9af1-32965acb95cc', '61d1aff4-259a-4ad3-9009-60090406a106'),
	('116522fd-ce8a-44f7-babc-b4257eae4e42', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('116522fd-ce8a-44f7-babc-b4257eae4e42', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('3af5ade1-8ccc-4996-a700-c5fa34bdf225', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('3af5ade1-8ccc-4996-a700-c5fa34bdf225', 'deb033ed-cddb-4046-9852-aae3fe1a1a3f'),
	('3af5ade1-8ccc-4996-a700-c5fa34bdf225', 'bc3efc6a-921e-46d5-9567-fdc0cc571a4c'),
	('3af5ade1-8ccc-4996-a700-c5fa34bdf225', '1b3daa70-11b0-4deb-a22b-05a84f411852'),
	('3af5ade1-8ccc-4996-a700-c5fa34bdf225', '69593f45-2c0b-4772-92cf-c5ff7d9b8f0f'),
	('32af7757-cc0d-4b74-a5bd-6f2902029392', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('32af7757-cc0d-4b74-a5bd-6f2902029392', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('e3d30d06-9675-46ed-99e7-e70c87166842', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('e3d30d06-9675-46ed-99e7-e70c87166842', '73d7cdf5-169b-420a-98e8-5a6556861313'),
	('eeb214f0-4fc6-439f-a85e-df3aaa398412', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('eeb214f0-4fc6-439f-a85e-df3aaa398412', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('43502d37-42df-4c1a-b313-4d1f3ff1183d', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('43502d37-42df-4c1a-b313-4d1f3ff1183d', '62bf1ea4-b714-448c-a05c-8a50bec2694b'),
	('43502d37-42df-4c1a-b313-4d1f3ff1183d', '2593d08a-886e-4fcf-9f4c-d36eef90d843'),
	('7b7e4848-cb54-4348-b39e-0693b352886e', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('7b7e4848-cb54-4348-b39e-0693b352886e', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('e634fbb0-d815-4f90-af5f-76d4f50a3e02', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('e634fbb0-d815-4f90-af5f-76d4f50a3e02', '3948018c-7e4f-499b-9533-6821587a80f0'),
	('d0a7d918-e074-4c6b-a472-9fb17dece216', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('d0a7d918-e074-4c6b-a472-9fb17dece216', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('32690335-a222-4f6b-a9cf-197d6284118e', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('32690335-a222-4f6b-a9cf-197d6284118e', 'ad68fa50-a09a-420f-bc15-37ebac25794d'),
	('32690335-a222-4f6b-a9cf-197d6284118e', '5590fbed-a210-425c-bec8-1e9310268ace'),
	('32690335-a222-4f6b-a9cf-197d6284118e', 'd84674df-4d41-422c-baaf-f86482c1071c'),
	('a71200c6-94d5-48b2-b597-32764a7314e8', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('a71200c6-94d5-48b2-b597-32764a7314e8', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('95696839-8c32-44c7-a44e-6e2b8fef51ab', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('95696839-8c32-44c7-a44e-6e2b8fef51ab', '5823318d-b1c0-4fdb-82e3-5bcea461bb83'),
	('95696839-8c32-44c7-a44e-6e2b8fef51ab', 'f37749bc-ddfd-4e72-8cd3-f0386d10ba01'),
	('db5c08d9-7225-499c-82d3-93a54473a3a7', '68666219-2e5e-44cd-94dc-f6665b512d91');
INSERT INTO public.event_sources VALUES
	('db5c08d9-7225-499c-82d3-93a54473a3a7', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('d37aaa5d-2dee-4183-b16d-3907675fe1b8', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('d37aaa5d-2dee-4183-b16d-3907675fe1b8', '27b08155-06e4-4c92-a34c-bb06cd40dc85'),
	('d37aaa5d-2dee-4183-b16d-3907675fe1b8', '4fd43b85-28af-4837-8814-fea801a7e95b'),
	('d37aaa5d-2dee-4183-b16d-3907675fe1b8', '91a46290-3b79-4ceb-9e66-531ac344f363'),
	('34a7d074-dad0-4b7b-ac0e-ec49f7656341', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('34a7d074-dad0-4b7b-ac0e-ec49f7656341', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('c555fe0a-25f7-4f5a-ba84-d7a438ee781c', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('c555fe0a-25f7-4f5a-ba84-d7a438ee781c', 'c69f6f0e-8ea6-4094-9d4f-b6d95b1542d0'),
	('94c08bd3-0f60-43ee-820f-582cf65d86af', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('94c08bd3-0f60-43ee-820f-582cf65d86af', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('2e14e06e-382b-4986-bcb5-54eb10c74105', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('2e14e06e-382b-4986-bcb5-54eb10c74105', 'abd3d8f2-5cfb-4604-9d7c-1d9140f63f7f'),
	('2e14e06e-382b-4986-bcb5-54eb10c74105', '2e2251f4-4429-43b3-926b-b6ff55a24270'),
	('3e5e3d1e-c647-4c33-8324-f9496401ce14', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('3e5e3d1e-c647-4c33-8324-f9496401ce14', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('ade5c440-c47e-4f9c-bc0c-3284bc71f50b', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('ade5c440-c47e-4f9c-bc0c-3284bc71f50b', 'ee917f74-4e8b-40c5-81d4-89db170b80b7'),
	('ade5c440-c47e-4f9c-bc0c-3284bc71f50b', '0449872a-e3d3-4794-981a-5afc8470769e'),
	('ab4bf5eb-8281-4213-9330-38a9400ac4d9', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('ab4bf5eb-8281-4213-9330-38a9400ac4d9', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('49bcfc1e-8b0c-46ec-8625-014395e6e853', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('49bcfc1e-8b0c-46ec-8625-014395e6e853', '2ae5be08-463c-4f27-a3fc-ea631de776b8'),
	('49bcfc1e-8b0c-46ec-8625-014395e6e853', '400752aa-9607-48fd-b2d7-9d64ab0024ca'),
	('73969ff5-c410-4d83-aad5-14a3899f141d', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('73969ff5-c410-4d83-aad5-14a3899f141d', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('4cb2911f-2e2c-4c76-8357-79d01a671a29', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('4cb2911f-2e2c-4c76-8357-79d01a671a29', '739c706a-ba4c-4144-9026-88ab41bdc7d9'),
	('4cb2911f-2e2c-4c76-8357-79d01a671a29', '0b39c94d-6ab6-417f-a474-3d985c7d5f7f'),
	('4cb2911f-2e2c-4c76-8357-79d01a671a29', 'd929a5cf-1709-45b1-8aa4-a35a35671e45'),
	('14ab5235-b061-49f6-8c2a-ad886a8748d4', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('14ab5235-b061-49f6-8c2a-ad886a8748d4', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('2d585478-4ee3-4429-8e32-fee974b444f5', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('2d585478-4ee3-4429-8e32-fee974b444f5', '1e3596df-3f8f-474c-a524-213211178b4b'),
	('2d585478-4ee3-4429-8e32-fee974b444f5', 'c2714d86-0489-43ba-87ab-86bbf05bbf31'),
	('8bf6d382-a2cc-425d-81ba-8b4b30c8b600', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('8bf6d382-a2cc-425d-81ba-8b4b30c8b600', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('8ccc503a-4600-46a8-84e3-171dd1cb56dd', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('8ccc503a-4600-46a8-84e3-171dd1cb56dd', 'a98f44c5-f3b9-4557-8f52-fef3d7366cf1'),
	('8ccc503a-4600-46a8-84e3-171dd1cb56dd', 'e8af0d15-f1fd-4016-97f2-51197817301e'),
	('8ccc503a-4600-46a8-84e3-171dd1cb56dd', '4118be8b-e48d-461b-9605-8314bce522c3'),
	('8ccc503a-4600-46a8-84e3-171dd1cb56dd', 'b740c741-359d-413a-8879-1c7ae31b3469'),
	('6bbb9e40-4a54-467e-85a4-93250733a0b5', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('6bbb9e40-4a54-467e-85a4-93250733a0b5', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('4b09f95d-f780-4ddf-8f54-b857f21a6b38', '2107d776-ff4a-4326-aed8-259db779920d'),
	('4b09f95d-f780-4ddf-8f54-b857f21a6b38', '0f351adb-4013-4b98-9257-b15f0729aa86'),
	('4b09f95d-f780-4ddf-8f54-b857f21a6b38', 'd9b7df8c-eada-44d2-b54e-cb387226aa21'),
	('947cde59-b664-44cf-9b5c-65ce6b500b58', '2107d776-ff4a-4326-aed8-259db779920d'),
	('947cde59-b664-44cf-9b5c-65ce6b500b58', '5460a660-4605-4c1c-9260-e4003485a913'),
	('47f329fd-bcbb-4b32-b060-5a05a73e3fc1', '2107d776-ff4a-4326-aed8-259db779920d'),
	('47f329fd-bcbb-4b32-b060-5a05a73e3fc1', '1dca5e56-e942-48c2-b84a-1b49d96f3759'),
	('881cdcef-16e2-4502-91e5-db870eeec0ab', '2107d776-ff4a-4326-aed8-259db779920d'),
	('881cdcef-16e2-4502-91e5-db870eeec0ab', '5460a660-4605-4c1c-9260-e4003485a913'),
	('1c59213c-c71b-49a7-9642-c4f28d6bc806', '2107d776-ff4a-4326-aed8-259db779920d'),
	('1c59213c-c71b-49a7-9642-c4f28d6bc806', '4d7ad5ae-ce75-4c0c-ba56-c4afbbe86cf5'),
	('ad8ef1f0-f596-4fc1-9b7d-9188c4df26af', '2107d776-ff4a-4326-aed8-259db779920d'),
	('ad8ef1f0-f596-4fc1-9b7d-9188c4df26af', '5460a660-4605-4c1c-9260-e4003485a913'),
	('6111d121-6a39-49dc-ba79-cdfae08d2f90', '2107d776-ff4a-4326-aed8-259db779920d'),
	('6111d121-6a39-49dc-ba79-cdfae08d2f90', 'f624b38e-abec-48d3-8b36-cf888f8cc3b0'),
	('6111d121-6a39-49dc-ba79-cdfae08d2f90', 'bd4c8c97-6188-42f1-92ef-3633b5587a01'),
	('4fd6960b-49f3-4841-9dd7-dce765ca9902', '2107d776-ff4a-4326-aed8-259db779920d'),
	('4fd6960b-49f3-4841-9dd7-dce765ca9902', '5460a660-4605-4c1c-9260-e4003485a913'),
	('57526044-ba69-47a2-8b34-263c403b38ff', '2107d776-ff4a-4326-aed8-259db779920d'),
	('57526044-ba69-47a2-8b34-263c403b38ff', 'f25c4417-8eb9-4194-98c4-dff3a735be1e'),
	('57526044-ba69-47a2-8b34-263c403b38ff', '7522aaee-8562-4665-934d-6beb85e0069c'),
	('57526044-ba69-47a2-8b34-263c403b38ff', '5483bdda-3ca4-41ee-9506-c5897e583bbb'),
	('81f5e2ad-3b90-4b80-b4ec-9160af990ec2', '2107d776-ff4a-4326-aed8-259db779920d'),
	('81f5e2ad-3b90-4b80-b4ec-9160af990ec2', '5460a660-4605-4c1c-9260-e4003485a913'),
	('c63378e0-62b3-444b-91bd-7bf877905455', '2107d776-ff4a-4326-aed8-259db779920d'),
	('c63378e0-62b3-444b-91bd-7bf877905455', '88f93582-0249-444d-aaa5-ca98ba2ba33f'),
	('c63378e0-62b3-444b-91bd-7bf877905455', '20098494-34ae-4acb-8a66-3a7e57914caa'),
	('c63378e0-62b3-444b-91bd-7bf877905455', '60a6457e-c9aa-44c7-9442-2853a8b6092d'),
	('c63378e0-62b3-444b-91bd-7bf877905455', 'b2644bc7-7eb7-4207-8992-65208bb56b7e'),
	('8a40d9ef-0a4f-4995-b740-bf6481f70c9f', '2107d776-ff4a-4326-aed8-259db779920d'),
	('8a40d9ef-0a4f-4995-b740-bf6481f70c9f', '5460a660-4605-4c1c-9260-e4003485a913'),
	('08aaf720-7515-46b1-a622-5af24d69b5a1', '2107d776-ff4a-4326-aed8-259db779920d'),
	('08aaf720-7515-46b1-a622-5af24d69b5a1', 'b6b75882-2011-4034-881b-8470a266014a'),
	('08aaf720-7515-46b1-a622-5af24d69b5a1', '3e70410f-0b94-45ce-8ff8-284e2c652f4f'),
	('08aaf720-7515-46b1-a622-5af24d69b5a1', 'c3682a5c-da95-467c-9e5f-4a07754d47fd'),
	('08aaf720-7515-46b1-a622-5af24d69b5a1', '890c939f-3226-4c72-a98d-fa6e4fdbb9cd'),
	('dd93e1cf-e3ca-4245-8d30-68e5a7586021', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('dd93e1cf-e3ca-4245-8d30-68e5a7586021', 'ad781b0c-fbf5-43a3-a4a3-d45ec84b3beb'),
	('f0fa8dd3-633e-4cc8-aee4-5e11d9d7a0b1', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('f0fa8dd3-633e-4cc8-aee4-5e11d9d7a0b1', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('f27176ac-1053-4360-b5d5-9e72497a4960', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('f27176ac-1053-4360-b5d5-9e72497a4960', '18b306df-3616-41c1-943b-db9bc8cec1c0'),
	('75784438-98ba-4547-8b6b-2380e3c3fb41', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('75784438-98ba-4547-8b6b-2380e3c3fb41', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('fa60422b-68de-44d0-8369-266edf092d26', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('fa60422b-68de-44d0-8369-266edf092d26', '0792df69-396f-4479-b908-7e04da0a633d'),
	('fa60422b-68de-44d0-8369-266edf092d26', '0bf2a78f-714e-4bc0-8cf1-85afac58619b'),
	('32c242b3-16dd-4293-8173-36787d68e44c', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('32c242b3-16dd-4293-8173-36787d68e44c', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('f989be02-856b-4cbe-833f-d4ce557b3be7', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('f989be02-856b-4cbe-833f-d4ce557b3be7', '2a688bc5-eaa6-4a25-8b52-238c0d5b06d1'),
	('f989be02-856b-4cbe-833f-d4ce557b3be7', '743fd05e-0f95-4a22-8d7e-5d8ab3338897'),
	('c572bf11-f552-4a83-b182-ece7c3440755', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('c572bf11-f552-4a83-b182-ece7c3440755', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('3827848b-5e48-42cb-a40f-f3a1632e1752', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('3827848b-5e48-42cb-a40f-f3a1632e1752', 'f5645f1b-75a9-4575-8676-895f2fa21ae0'),
	('ac195e0d-ec6d-4ecc-896a-bf7290b52063', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('ac195e0d-ec6d-4ecc-896a-bf7290b52063', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('47233802-3f24-4ce6-81a5-252b833c9501', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('47233802-3f24-4ce6-81a5-252b833c9501', 'e2ec9a68-abfa-4ef6-b1c1-ba9e997be9e1'),
	('47233802-3f24-4ce6-81a5-252b833c9501', 'c03ad5a8-614b-4617-b5cd-b8096c0c9843'),
	('47233802-3f24-4ce6-81a5-252b833c9501', '8338d28c-4d1d-4aa5-bcb8-1d0efd42f69b'),
	('fcd9d220-0a18-430c-be92-7ae9bf3ba889', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('fcd9d220-0a18-430c-be92-7ae9bf3ba889', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('53916ddc-fa95-491e-b272-2e883cda644f', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('53916ddc-fa95-491e-b272-2e883cda644f', 'd4d86d3a-dfae-4fe2-b641-82d26a7bb0a4'),
	('46d78b8b-4602-4a1f-b21b-ea8e797539df', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('46d78b8b-4602-4a1f-b21b-ea8e797539df', 'd62c84e6-4c37-4772-b92f-8bb8f3432a53'),
	('46d78b8b-4602-4a1f-b21b-ea8e797539df', '99c3b7dc-b6e2-46fc-8f19-fbbc96b0f47d'),
	('8c72f991-720a-46db-8097-2608990f05d5', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('8c72f991-720a-46db-8097-2608990f05d5', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('f07bcc01-81c4-4206-b569-31ff23774b82', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('f07bcc01-81c4-4206-b569-31ff23774b82', 'fb3aa415-e374-4a68-b085-1e61c00ad3d5'),
	('f07bcc01-81c4-4206-b569-31ff23774b82', '71c05d39-354c-4914-9b1a-f5323bc7e331'),
	('f07bcc01-81c4-4206-b569-31ff23774b82', '96d5c7db-2b44-445f-9723-e3efb9689722'),
	('f07bcc01-81c4-4206-b569-31ff23774b82', '4a757b3c-cebd-41d3-897a-2e91ce8279f2'),
	('858c306e-8054-4212-95d3-81ed9ae77dc0', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('858c306e-8054-4212-95d3-81ed9ae77dc0', 'c64ece79-9b94-460a-817c-e00ae22c182e'),
	('be553c28-0a10-4619-a97b-f0ed8db8e01f', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('be553c28-0a10-4619-a97b-f0ed8db8e01f', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('8f03bd15-04f2-4b6c-b41b-ddc2fc11c26f', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('8f03bd15-04f2-4b6c-b41b-ddc2fc11c26f', 'ac3979da-5f22-4b9c-849d-1bfe756661dd'),
	('848b503a-107a-485c-8087-3254ba1ea021', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('848b503a-107a-485c-8087-3254ba1ea021', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('6e4da677-7b5a-42bb-907a-bfea60b20bd6', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('6e4da677-7b5a-42bb-907a-bfea60b20bd6', 'c8243eeb-d979-49e4-8a97-4690edf7d903'),
	('6e4da677-7b5a-42bb-907a-bfea60b20bd6', '1c73a29e-8da9-41d1-a743-72eeeb2db023'),
	('5bb22833-771a-4a43-830a-9d056177bdb0', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('5bb22833-771a-4a43-830a-9d056177bdb0', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('2262fbfd-f818-4374-9d2f-f7b2e4375f70', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('2262fbfd-f818-4374-9d2f-f7b2e4375f70', '5396c0f9-969d-4efd-817d-51bd9bbc74ad'),
	('2262fbfd-f818-4374-9d2f-f7b2e4375f70', '406ce181-bc7b-4077-94f1-2bc77f38ca95'),
	('1c6743de-caa9-417a-a36f-c56b89539c88', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('1c6743de-caa9-417a-a36f-c56b89539c88', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('67d399e9-fb6f-4954-8631-fb89ecc978e1', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('67d399e9-fb6f-4954-8631-fb89ecc978e1', '0c154d9f-b1ef-4e31-8f84-9a39919e52a0'),
	('67d399e9-fb6f-4954-8631-fb89ecc978e1', '5b102465-c195-4118-b7c4-0af918a21736'),
	('c926f9c0-3786-4d87-903f-d3b335bd8b2d', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('c926f9c0-3786-4d87-903f-d3b335bd8b2d', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('8f9f44b8-31ca-43c3-af95-2662285f38fd', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('8f9f44b8-31ca-43c3-af95-2662285f38fd', '36f41d35-68ff-4bb6-8516-08a7e56fb397'),
	('8f9f44b8-31ca-43c3-af95-2662285f38fd', '40708d62-2369-48b6-a6b6-bb7dfdcba7c8'),
	('24c295f6-1a14-40a2-af5a-27af4f86fd33', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('24c295f6-1a14-40a2-af5a-27af4f86fd33', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('2157c68a-fa85-4c70-8f44-3c8cfc0af97a', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('2157c68a-fa85-4c70-8f44-3c8cfc0af97a', '415186ae-5b9d-4973-a248-8f033d2b9d6e'),
	('2157c68a-fa85-4c70-8f44-3c8cfc0af97a', '22af3f6b-9425-46d8-9694-bf5431cd5d32'),
	('2157c68a-fa85-4c70-8f44-3c8cfc0af97a', '885bc7ce-dcee-4b24-957a-5e0d0b5c1f0a'),
	('2157c68a-fa85-4c70-8f44-3c8cfc0af97a', 'ffb86b36-7cb1-4b4b-a470-9cec6a8ca907'),
	('56b8fdd8-63e1-462d-9db6-4cc01866f3c8', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('56b8fdd8-63e1-462d-9db6-4cc01866f3c8', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('41c2f1f0-460a-4c66-8732-3287af90149d', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('41c2f1f0-460a-4c66-8732-3287af90149d', '9b78df7c-0795-4cc8-afba-c27206c33ddd'),
	('41c2f1f0-460a-4c66-8732-3287af90149d', 'ba1eb6ad-991e-44c0-ac1b-f8308744af28'),
	('41c2f1f0-460a-4c66-8732-3287af90149d', 'baf02352-4b37-4c2c-822e-9e14b26709f5'),
	('41c2f1f0-460a-4c66-8732-3287af90149d', 'a9689d7a-6409-4188-8837-0353dc782900'),
	('37f55100-6258-485b-81c5-642653cd2271', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('37f55100-6258-485b-81c5-642653cd2271', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('0ed61338-20cd-46ad-8fd9-ed3ab1956589', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('0ed61338-20cd-46ad-8fd9-ed3ab1956589', '7e45914b-2d15-427d-9442-ff48f37bda2c'),
	('0ed61338-20cd-46ad-8fd9-ed3ab1956589', '24391efb-c99a-4fa3-bfb6-43829d8117a0'),
	('0ed61338-20cd-46ad-8fd9-ed3ab1956589', 'fad09131-d456-4dad-a63d-d8f3f99be6c1');


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.events VALUES
	('2d289acb-c529-4c07-8f1d-f12dc66b0791', 'founding', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{f39b2f2c-bf6b-4b62-af52-85deec3c5e18,b6bd8e6e-cac7-470f-bd96-17cd16d44b9e}', '1995-01-01', 'year', 'BioWare founded by Ray Muzyka and Greg Zeschuk', 'The case file dates the founding to 1995 and names the two founders. Core leads tracked across the catalogue: Ray Muzyka, Greg Zeschuk, James Ohlen, Casey Hudson, Drew Karpyshyn, David Gaider, Mike Laidlaw, Mark Darrah. Counts are at each release; leads who had not joined yet count as absent.', 'confirmed', NULL, NULL),
	('6ba76920-625e-4891-8f4b-326629c727d8', 'acquisition', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2007-01-01', 'year', 'EA acquires BioWare', 'Dated 2007 in the case file, the year Mass Effect shipped. The day and month are not given.', 'confirmed', NULL, NULL),
	('5edaf7e3-7351-4397-ae55-b95f687c4d22', 'departure', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{f39b2f2c-bf6b-4b62-af52-85deec3c5e18,b6bd8e6e-cac7-470f-bd96-17cd16d44b9e,dd5d5df1-3ade-44ee-adbf-1fa42aa69a0f}', '2012-01-01', 'year', 'Founders retire; Drew Karpyshyn leaves', 'The case file lists both in 2012. Karpyshyn, the lead writer, left before the March 2012 launch of Mass Effect 3. The month is not given, so the row is stored as 2012.', 'confirmed', NULL, NULL),
	('af6a3afc-f262-4b82-a455-cbcfd5d2fd41', 'departure', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{0202de2e-9079-4cb0-a4b8-2798c2d5b97d}', '2014-01-01', 'year', 'Casey Hudson leaves', 'Dated 2014. He is named again when he and Mark Darrah leave in 2020, so the case file has him back in between. The return date is not given and is not stored.', 'confirmed', NULL, NULL),
	('a2af10b9-fb23-46e0-8ba1-e2c129c84fd7', 'departure', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{dc0632e9-bbe0-4d0d-93cd-7ff5159e2ca9}', '2016-01-01', 'year', 'David Gaider leaves', 'Dated 2016.', 'confirmed', NULL, NULL),
	('104ad209-4598-4145-8920-917c30bf134c', 'departure', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{ee6ac62e-1d3e-4868-beac-51acf8f0c8ee}', '2017-01-01', 'year', 'Mike Laidlaw leaves', 'The 2017 case-file line also includes the DA4 reboot and the Montreal merger, stored here as separate rows in the same year.', 'confirmed', NULL, NULL),
	('8233d3a0-3ec2-47c5-9d42-43fd23119db3', 'restart', '5dcc1411-220a-4639-8afa-d8ece849f930', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2017-01-01', 'year', 'DA4 rebooted', 'Original version scrapped in 2017. The project later shipped as Dragon Age: The Veilguard.', 'confirmed', NULL, NULL),
	('fc6c189e-db68-4bf1-9e00-41fa550e1fb6', 'restructure', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2017-01-01', 'year', 'BioWare Montreal merged into Motive', 'The 2017 event line says Montreal merged into Motive. The Andromeda aftermath says Montreal folded into Motive.', 'confirmed', NULL, NULL),
	('cb952f94-9940-4eea-b59d-b14ee494363f', 'departure', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{65229897-8b71-4326-907c-e328cebad73d}', '2018-01-01', 'year', 'James Ohlen leaves', 'Dated 2018. The game files say he stayed until 2018.', 'confirmed', NULL, NULL),
	('e23e777f-6d7c-4339-9e6a-28d0ad84dd62', 'departure', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{0202de2e-9079-4cb0-a4b8-2798c2d5b97d,4ca0c976-4e56-4755-9caf-8ed33e05f7d8}', '2020-01-01', 'year', 'Casey Hudson and Mark Darrah leave', 'Dated 2020. Mark Darrah is named as a core lead. The case file does not give him a job title, so no role title is stored.', 'confirmed', NULL, NULL),
	('ba308225-cfca-4dbb-bc5e-d71598aeb9a2', 'shutdown', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2021-01-01', 'year', 'Anthem NEXT cancelled', 'Dated 2021. The game file also lists the Cataclysm event and the NEXT cancellation.', 'confirmed', NULL, NULL),
	('b9414ec8-e8c7-441d-98a7-33752ebd6197', 'layoffs', NULL, 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2023-08-01', 'month', 'About 50 people laid off', 'The headcount note says Aug 2023, ~50 laid off. It does not say how many remained.', 'confirmed', NULL, NULL),
	('d098f814-5c90-4b53-9eeb-c2440efbfd71', 'shutdown', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2025-07-01', 'month', 'EA announces the Anthem shutdown', 'The case file footer attributes the Anthem shutdown to EA''s July 2025 announcement. The servers shut off later.', 'confirmed', NULL, NULL),
	('a182b8e7-abef-4de6-bbaa-5703eee922bd', 'departure', '5dcc1411-220a-4639-8afa-d8ece849f930', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{972facee-b453-491d-a4b9-2c078fa07a7b}', '2025-01-01', 'year', 'Veilguard director leaves', 'The event list dates this to 2025. The game file says Corinne Busche left about three months after the October 2024 launch. The month is approximate, so the row stays at year precision.', 'confirmed', NULL, NULL),
	('c3b67732-ea24-45a0-af9e-99e98f4e0eef', 'layoffs', '5dcc1411-220a-4639-8afa-d8ece849f930', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2025-01-01', 'year', 'EA restructures BioWare', 'The case file says EA restructured BioWare, moved the Dragon Age team off, and cut the team. It pairs this with the director leaving in 2025. A separate layoff count for the restructure is not given. Headcount is reported as fewer than 100 in January 2025.', 'confirmed', NULL, NULL),
	('29f2eb11-2990-43f7-a74b-a5d02f4aa186', 'shutdown', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2026-01-12', 'day', 'Anthem servers shut off', 'The game file dates the shutdown to January 12, 2026.', 'confirmed', NULL, NULL),
	('b60f9152-63cb-4c04-972e-8659042a2453', 'founding', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2010-01-01', 'year', 'Founded as Zipline Studios in Vancouver', 'The case file does not state a studio acquisition date. A 2012 layoff followed the cancellation of Microsoft Flight, so Microsoft is recorded as owner from the 2010 founding. That start is inferred from the Flight layoff, not from a sentence that says Microsoft founded Zipline.', 'confirmed', NULL, NULL),
	('566d6a72-2a59-466b-9fb8-329bc6486001', 'rename', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2012-01-01', 'year', 'Renamed Black Tusk', 'The 2012 case-file line pairs the rename with the Microsoft Flight layoff.', 'confirmed', NULL, NULL),
	('43680f6f-4201-47cf-be95-92eecc2fc4e8', 'layoffs', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2012-01-01', 'year', '35 laid off after Microsoft Flight cancelled', 'Dated 2012. The case file gives the count as 35.', 'confirmed', NULL, NULL),
	('1bfd9517-5cd9-4b2f-974d-5b4638e67bb9', 'acquisition', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7}', '2014-01-01', 'year', 'Microsoft buys Gears from Epic; Rod Fergusson takes over', 'This is the Gears purchase, not a purchase of the Vancouver studio. Fergusson, producer of the Epic trilogy, takes over the studio. Dated 2014.', 'confirmed', NULL, NULL),
	('d6d05a99-7360-40e8-b684-1af77109a7aa', 'rename', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2015-01-01', 'year', 'Renamed The Coalition (~200 staff)', 'Dated 2015. The case file pairs the rename with about 200 staff. Ultimate Edition''s aftermath says the studio was renamed two months before that August 2015 release. The month of the rename is not stored beyond the year.', 'confirmed', NULL, NULL),
	('a169d699-6f64-4f19-bbcc-a99ede29e2c4', 'policy', '873f30db-91ad-44ac-a2da-250067c5be58', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2019-01-01', 'year', 'Smoking removed from Gears; Gears 5 day-one on Game Pass', 'Dated 2019 in the event list. The Gears 5 scorecard ties the smoking removal to a partnership with an anti-tobacco group, and notes day-one Game Pass.', 'confirmed', NULL, NULL),
	('2decedf8-a457-4880-825b-9ea9f26c93a9', 'departure', '873f30db-91ad-44ac-a2da-250067c5be58', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7,451e12bd-c601-48ba-a073-461936063545}', '2020-02-01', 'month', 'Fergusson leaves for Blizzard; Mike Crump named head', 'The event list dates this to 2020. The Gears 5 file says Fergusson left five months after the September 2019 launch, which is February 2020. The Tactics file says he left two months before the April 2020 launch. The row uses February 2020 and does not invent a day. Mike Crump is named studio head at the same time.', 'confirmed', NULL, NULL),
	('dfd04fcc-762a-457d-a362-084af21a7cb3', 'engine', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2021-01-01', 'year', 'Studio moves to Unreal Engine 5', 'Dated 2021.', 'confirmed', NULL, NULL),
	('52bbd379-8234-4e7c-9083-4a76f863748e', 'layoffs', NULL, '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2023-01-01', 'year', 'Hit by Microsoft''s company-wide layoffs', 'Dated 2023. The case file does not give a count.', 'confirmed', NULL, NULL),
	('c4fdde8c-0f2c-46c2-955e-b9c0cb0a7cc0', 'reveal', 'b64e2c94-09df-4270-8f06-17dcb9300641', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2024-01-01', 'year', 'E-Day announced', 'Dated 2024. The month is not given.', 'confirmed', NULL, NULL),
	('95266e93-87d4-4497-9cdf-ddbc45644c0c', 'layoffs', 'b64e2c94-09df-4270-8f06-17dcb9300641', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2026-10-01', 'month', 'Xbox Reset cuts; story director laid off the week E-Day went gold', 'The case file says the story director was laid off the week the game went gold, during Xbox''s 2026 cuts. It does not name the director or the day. Stored as October 2026. Sources named for the 2026 layoffs: God is a Geek and Beebom.', 'confirmed', NULL, NULL),
	('eb93966f-f671-4581-9c26-12169416b196', 'founding', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '1991-01-01', 'year', 'Founded in Chicago by Alex Seropian; Jason Jones joins in 1992', 'The studio behind Halo and Destiny went independent twice, sold to Sony for $3.6B in 2022, and by 2026 had ended Destiny 2''s live updates, cut about 300 more jobs and taken a ~$765M impairment after Marathon fell short. Founded in Chicago in 1991, Bungie made Halo for Microsoft, split off in 2007, and built Destiny under a 10-year Activision deal it ended early in 2019. Sony bought the studio in 2022 for $3.6 billion. Three layoff rounds, two CEO changes and the delayed launch of Marathon followed.', 'confirmed', NULL, NULL),
	('d210d9b4-002f-4049-bfca-acc54c2e62eb', 'acquisition', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2000-06-19', 'day', 'Microsoft acquires Bungie (June 19)', NULL, 'confirmed', NULL, NULL),
	('219e7267-3fde-49da-846e-8014e0be6158', 'restructure', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2007-01-01', 'year', 'Splits from Microsoft and becomes independent; Microsoft keeps the Halo IP', NULL, 'confirmed', NULL, NULL),
	('5ddc5b30-8fd1-48d9-b2f8-e672ae51b06f', 'policy', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2010-01-01', 'year', 'Signs 10-year publishing deal with Activision for Destiny', NULL, 'confirmed', NULL, NULL),
	('9acf8543-e4e1-46a9-9f40-2a7f4ba64d4a', 'departure', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2016-01-01', 'year', 'Harold Ryan steps down; Pete Parsons becomes CEO', NULL, 'confirmed', NULL, NULL),
	('218f8159-2dcf-4f90-9c13-66fd4a0cda7e', 'policy', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2018-01-01', 'year', 'NetEase invests $100M for a minority stake', NULL, 'confirmed', NULL, NULL),
	('0414d653-7da0-43b4-b51c-7e5dd8a4b8dc', 'restructure', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2019-01-10', 'day', 'Ends Activision partnership and self-publishes Destiny (Jan 10)', NULL, 'confirmed', NULL, NULL),
	('86d378a4-1778-429b-8915-815ce74ab5e7', 'acquisition', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2022-01-31', 'day', 'Sony acquires Bungie for $3.6B (announced Jan 31, closed July 15)', NULL, 'confirmed', NULL, NULL),
	('e57a032a-eefb-45d4-bcc9-56a9256c1f33', 'layoffs', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2023-10-30', 'day', '~100 layoffs (Oct 30); The Final Shape delayed to June 2024, Marathon to 2025', NULL, 'confirmed', NULL, NULL),
	('14ffd2f6-dac3-42d6-9972-a15e0c5dd072', 'layoffs', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2024-07-31', 'day', '220 laid off and 155 roles moved to SIE (July 31); Marathon director Chris Barrett fired', NULL, 'confirmed', NULL, NULL),
	('50c36cd5-e1cc-4153-b3bd-317853da9733', 'departure', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2025-08-21', 'day', 'Marathon art plagiarism (May) and indefinite delay (June); Parsons steps down, Justin Truman named CEO (Aug 21)', NULL, 'confirmed', NULL, NULL),
	('eedc91d2-9392-4354-9ca2-1fafaf14c1d8', 'controversy', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2026-03-05', 'day', 'Marathon launches Mar 5; Sony reports ~$765M FY25 impairment on Bungie (May)', NULL, 'confirmed', NULL, NULL),
	('6c56ddb5-f34a-4219-addb-39081668bc4a', 'layoffs', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2026-06-09', 'day', 'Final Destiny 2 content update June 9; 292 laid off and Truman replaced by Poria Torkan (June)', NULL, 'confirmed', NULL, NULL),
	('9909c8af-9843-4a56-82e7-dbd5a8d372c9', 'policy', NULL, '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2026-09-01', 'month', 'Bungie reverses course on Destiny 2 and restores vaulted content (Sept)', NULL, 'confirmed', NULL, NULL),
	('9c915691-0029-4069-a429-d3f9cd81460e', 'founding', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2002-01-01', 'year', 'Founded by Grant Collier, Jason West and Vince Zampella with Activision funding', 'The studio that created Call of Duty''s Modern Warfare series lost its founders and dozens of staff in 2010, rebuilt over the following decade, and launched Modern Warfare 4 on Oct 23, 2026. Founded in 2002 by Grant Collier, Jason West and Vince Zampella, Infinity Ward made Call of Duty and redefined the series with Call of Duty 4: Modern Warfare in 2007. Activision fired West and Zampella in March 2010, and at least 20 staff followed within weeks, many to Respawn. The studio now runs offices in California, Poland, Texas, Spain and Mexico.', 'confirmed', NULL, NULL),
	('0f2a94c7-e858-418b-9361-0174e7a8f188', 'acquisition', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2003-01-01', 'year', 'Activision acquires full ownership after Call of Duty launches', NULL, 'confirmed', NULL, NULL),
	('f7033483-7113-4b19-a21a-94f65f61ea1d', 'launch', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2007-01-01', 'year', 'Call of Duty 4: Modern Warfare launches; becomes 2007''s top seller', NULL, 'confirmed', NULL, NULL),
	('dfd50087-e1fa-4537-a84d-dc5d73320f83', 'departure', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2010-03-01', 'day', 'Activision fires West and Zampella (Mar 1) for ''insubordination''', NULL, 'confirmed', NULL, NULL),
	('89853c0b-c536-4139-b393-c5028de5daf1', 'departure', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2010-04-01', 'month', 'West and Zampella found Respawn; at least 20 Infinity Ward staff leave by late April, many to Respawn', NULL, 'confirmed', NULL, NULL),
	('26593b80-104b-4b11-bf79-32fbdd171d7f', 'policy', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2011-01-01', 'year', 'Modern Warfare 3 co-developed with Sledgehammer and Raven', NULL, 'confirmed', NULL, NULL),
	('137cf404-0596-472a-9e20-26990a673a8c', 'policy', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2012-01-01', 'year', 'Infinity Ward employee group settles with Activision for $42M', NULL, 'confirmed', NULL, NULL),
	('63f1d5b3-620e-4768-83d6-5dfbdc186b2e', 'restructure', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2014-01-01', 'year', 'Neversoft merged into Infinity Ward', NULL, 'confirmed', NULL, NULL),
	('9859cc8b-4a18-4fe6-b042-978f8844ca79', 'policy', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2017-01-01', 'year', 'Kraków, Poland R&D studio opens', NULL, 'confirmed', NULL, NULL),
	('cdb67576-7d3a-4aaa-a785-9aadf11ca434', 'departure', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2021-05-01', 'month', 'Narrative director Jacob Minkoff and design director Taylor Kurosaki leave (May)', NULL, 'confirmed', NULL, NULL),
	('6d66467b-244c-451f-8a1a-defe3c34b5f8', 'policy', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2021-10-01', 'month', 'Infinity Ward Austin opens (Oct)', NULL, 'confirmed', NULL, NULL),
	('b711ef70-5526-4cfa-a699-c936360336bc', 'acquisition', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2023-10-13', 'day', 'Microsoft completes Activision Blizzard acquisition (Oct 13, $75.4B)', NULL, 'confirmed', NULL, NULL),
	('8abd4a4b-b12a-4ab4-ae08-96885d0bc9fc', 'layoffs', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2024-01-01', 'month', 'Microsoft cuts ~1,900 gaming jobs; Infinity Ward among CoD studios affected (Jan)', NULL, 'confirmed', NULL, NULL),
	('bfaa170e-f373-4241-bfce-cb9cde5bb20a', 'reveal', NULL, '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2026-05-28', 'day', 'Modern Warfare 4 announced (May 28) and launches Oct 23 without day-one Game Pass', NULL, 'confirmed', NULL, NULL),
	('6bb926fb-3abd-450a-9bd6-1cf977841e12', 'rename', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '1994-01-01', 'year', 'Ted Price founds Xtreme Software, renamed Insomniac Games in 1995', 'The Ratchet & Clank and Resistance studio became PlayStation''s Marvel powerhouse after Spider-Man, but its first post-founder release, Marvel''s Wolverine, landed as its lowest-rated original game in a decade. Founded by Ted Price in 1994, Insomniac spent the PS3 era alternating Resistance and Ratchet & Clank before detouring through EA (Fuse) and Microsoft (Sunset Overdrive). Marvel''s Spider-Man (2018) led to Sony buying the studio in 2019, and the Spider-Man games have since sold tens of millions of copies. Marvel''s Wolverine shipped on September 15, 2026.', 'confirmed', NULL, NULL),
	('ec49ad51-932f-419b-bc12-01c6538b8d26', 'launch', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2006-01-01', 'year', 'Resistance: Fall of Man ships as a PS3 launch title', NULL, 'confirmed', NULL, NULL),
	('20b3cea2-679c-49d5-adbc-09832b14048f', 'policy', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2008-01-01', 'year', 'North Carolina studio opens, led by Chad Dezern and Shaun McCabe', NULL, 'confirmed', NULL, NULL),
	('e5f9c196-1f59-42c7-9dc3-8b1c08f8f8fa', 'reveal', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2010-01-01', 'year', 'EA Partners deal announced for Insomniac''s first multiplatform game (Fuse)', NULL, 'confirmed', NULL, NULL),
	('c98ff657-195d-4bea-8bdf-051e819201f0', 'policy', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2012-01-01', 'year', 'Ted Price says Insomniac will make no more Resistance games', NULL, 'confirmed', NULL, NULL),
	('9d5c8866-7cbe-4a04-8df6-b9de294c8c31', 'policy', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2014-01-01', 'year', 'Sunset Overdrive released by Microsoft; Insomniac keeps the IP', NULL, 'confirmed', NULL, NULL),
	('f1478d3c-9efa-42b3-93d7-6da9d81263f7', 'acquisition', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2019-11-15', 'day', 'Sony announces the acquisition (Aug), completed Nov 15 for ~$229M', NULL, 'confirmed', NULL, NULL),
	('377a23ad-71f3-4b97-83f8-9e7ce0ca16ff', 'reveal', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2021-01-01', 'year', 'Spider-Man 2 and Wolverine announced at PlayStation Showcase', NULL, 'confirmed', NULL, NULL),
	('f5741bbb-2c96-40f3-97de-dc4e18a1ae9f', 'controversy', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2023-01-01', 'year', 'Rhysida ransomware attack leaks 1.3M+ files, including a Wolverine build and the studio roadmap', NULL, 'confirmed', NULL, NULL),
	('69db42c9-f403-4292-a9a9-94280324a377', 'layoffs', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2024-02-27', 'day', 'Sony lays off ~900 staff, Insomniac included (Feb 27); Wolverine creative director Brian Horton departs (summer)', NULL, 'confirmed', NULL, NULL),
	('f1161a0c-fdde-40b6-8f0e-e5e18c141ab2', 'departure', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2025-03-01', 'month', 'Ted Price retires (Mar); Chad Dezern, Ryan Schneider and Jen Huang become co-studio heads', NULL, 'confirmed', NULL, NULL),
	('a3a2f26a-3e69-4f48-af4e-7c9cb8e159fd', 'launch', NULL, '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2026-09-15', 'day', 'Marvel''s Wolverine launches Sep 15 to a ~77 Metacritic', NULL, 'confirmed', NULL, NULL),
	('1b9f2dd7-4c4e-4506-bc8f-83d57e3384b1', 'founding', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2010-01-01', 'year', 'Playground Games opens in Leamington Spa, founded by ex-Codemasters staff Gavin Raeburn, Trevor Williams and Ralph Fulton', 'Playground Games, founded by UK racing veterans in 2010, has shipped six critically acclaimed Forza Horizon games and is now finishing its long-gestating Fable reboot, due February 23, 2027. Playground was founded in 2010 by Gavin Raeburn, Trevor Williams and Ralph Fulton, with staff drawn from Codemasters, Bizarre Creations, Black Rock and other UK racing studios, to build an open-world Forza spin-off with Turn 10. Microsoft acquired it in June 2018, partly on the strength of a second team formed in 2017 to make an open-world RPG that became the Fable reboot. Every Forza Horizon has scored 85 or higher on Metacritic.', 'confirmed', NULL, NULL),
	('0a4296f6-61c2-4941-a66d-43211352dceb', 'launch', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2012-01-01', 'year', 'Forza Horizon launches; the studio grows from 19 to 108 staff', NULL, 'confirmed', NULL, NULL),
	('9e7d75d5-0e8c-401e-99e1-b9cad15caf22', 'reveal', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2017-01-01', 'year', 'Second studio announced for a non-racing open-world game (the future Fable)', NULL, 'confirmed', NULL, NULL),
	('07353fd1-7aeb-4958-9b7a-34529b6b9ba1', 'acquisition', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2018-06-01', 'month', 'Microsoft acquires Playground Games (announced at E3, June)', NULL, 'confirmed', NULL, NULL),
	('da472760-8c4e-46f6-8bae-27c4d6d34b8a', 'reveal', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2020-01-01', 'year', 'Fable reboot officially announced at the Xbox Games Showcase', NULL, 'confirmed', NULL, NULL),
	('62da4172-5b19-4cbd-9a4e-926ced69bb20', 'departure', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2022-01-01', 'year', 'Co-founder Gavin Raeburn leaves; Trevor Williams becomes studio head', NULL, 'confirmed', NULL, NULL),
	('afa725d2-4d7e-4209-9dc7-43eab4432be8', 'policy', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2022-01-01', 'year', 'Bloomberg reports Eidos-Montréal is co-developing Fable', NULL, 'confirmed', NULL, NULL),
	('863eefcc-1123-4d1e-be16-ce9b0ea81f3e', 'policy', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2024-01-01', 'year', 'Third Leamington Spa studio opened to support Fable', NULL, 'confirmed', NULL, NULL),
	('60cc6c2c-8ce5-4ec9-bdf3-109349967da0', 'delay', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2025-02-01', 'month', 'Fable delayed from 2025 to 2026 (Feb)', NULL, 'confirmed', NULL, NULL),
	('1bbf9ac6-498a-40d0-a781-86b46628148d', 'launch', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2025-04-01', 'month', 'Forza Horizon 5 launches on PS5 (Apr)', NULL, 'confirmed', NULL, NULL),
	('c9bfca40-eb86-4663-ac5d-873cc9a5bbe0', 'layoffs', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2025-07-01', 'month', 'Turn 10 (Forza Motorsport) cut by nearly 50% in Xbox layoffs (Jul)', NULL, 'confirmed', NULL, NULL),
	('caf03b89-7f62-4d02-a601-324d46af512b', 'launch', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2026-05-19', 'day', 'Forza Horizon 6 launches (May 19); Fable moved to Feb 2027', NULL, 'confirmed', NULL, NULL),
	('9a6ac3da-6ab8-4006-baa4-b37006a7f923', 'layoffs', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2026-07-01', 'month', 'Xbox announces 3,200 job cuts and divests five studios; Playground not among those named (Jul)', NULL, 'confirmed', NULL, NULL),
	('20db8f7d-1592-4fc1-975c-a50b90c3e387', 'restructure', NULL, '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2026-09-22', 'day', 'Xbox merges Turn 10 into Playground as one Forza/Fable studio under Trevor Williams (Sep 22)', NULL, 'confirmed', NULL, NULL),
	('5fff5f4a-168d-4faf-aa04-c2f5864e9b44', 'founding', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '1988-01-01', 'year', 'David Jones founds DMA Design in Dundee (later Rockstar North)', 'Take-Two''s flagship label, led creatively by Edinburgh''s Rockstar North, made GTA IV, GTA V and Red Dead Redemption 2 into some of the best-selling games ever, and is now finishing Grand Theft Auto VI for a November 19, 2026 launch after two delays, a 2022 hack, and a disputed 2025 dismissal of 34 staff. Rockstar North began as DMA Design in Dundee in 1988, was bought by Take-Two in 1999 and renamed Rockstar North in 2002. Since GTA IV it has led a network of Rockstar studios that pool into very large single teams per game. GTA V has shipped over 230 million units and Red Dead Redemption 2 over 87 million.', 'confirmed', NULL, NULL),
	('09149aaa-b8e3-4341-8b30-7d8c9735639c', 'acquisition', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '1999-12-01', 'month', 'Take-Two buys DMA Design; Rockstar Games label formally announced (founded Dec 1998)', NULL, 'confirmed', NULL, NULL),
	('457f7f5c-5fb2-4f43-8980-4756920284fc', 'rename', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2002-01-01', 'year', 'DMA renamed Rockstar North; Rockstar San Diego, Rockstar Lincoln and Rockstar Vancouver (ex-Barking Dog) join the network', NULL, 'confirmed', NULL, NULL),
	('60aac16d-f38f-4bd6-aaad-c7908a43abc2', 'acquisition', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2008-01-01', 'year', 'Rockstar New England acquired; GTA IV ships', NULL, 'confirmed', NULL, NULL),
	('a9ea7c5f-0841-47cc-9ef8-794bac43b66e', 'restructure', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2012-01-01', 'year', 'Rockstar Vancouver folded into Rockstar Toronto after Max Payne 3', NULL, 'confirmed', NULL, NULL),
	('7d92ce74-ebba-4d37-b631-ea1840927b1f', 'reveal', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2016-02-01', 'month', 'Leslie Benzies'' exit announced; he sues Rockstar and Take-Two for $150M in royalties (settled confidentially Feb 2019)', NULL, 'confirmed', NULL, NULL),
	('a6369861-e0ee-4241-ac60-6017bfd6fcc1', 'launch', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2018-01-01', 'year', 'Houser ''100-hour weeks'' remark and Kotaku crunch report (77 staff) precede RDR2 launch', NULL, 'confirmed', NULL, NULL),
	('538525fa-19a3-47e2-b8a9-f286eac57317', 'acquisition', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2020-03-11', 'day', 'Co-founder Dan Houser leaves (Mar 11); Ruffian Games acquired as Rockstar Dundee (Oct)', NULL, 'confirmed', NULL, NULL),
	('b3a2387d-5d2e-41cf-8144-ae36c69a579b', 'controversy', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2022-09-01', 'month', 'Hacker leaks 90 GTA VI development videos from Rockstar''s Slack (Sept)', NULL, 'confirmed', NULL, NULL),
	('d4c4d674-ad64-42de-9570-0bc6c5688ea9', 'acquisition', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2025-11-19', 'day', 'Video Games Deluxe acquired as Rockstar Australia (Mar); GTA VI delayed to May 2026, then to Nov 19, 2026', NULL, 'confirmed', NULL, NULL),
	('6ae02be3-4a30-4ab1-a429-e17d3ef6cf29', 'layoffs', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2025-10-01', 'month', 'Rockstar fires 34 staff (31 UK, 3 Canada) citing leaks of confidential info; IWGB alleges union busting (Oct)', NULL, 'confirmed', NULL, NULL),
	('a7c829d6-2cd8-4ba4-bafa-328ce1602c9f', 'policy', NULL, '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2026-05-01', 'month', 'Rockstar Games Workers Union formed under IWGB (May); Glasgow unfair-dismissal tribunal opens (Sept)', NULL, 'confirmed', NULL, NULL),
	('92122e9a-e918-40f3-898c-1c35daeebd42', 'founding', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '1997-10-01', 'month', 'Founded in October by ex-Microsoft staff including Brian Fleming and Chris Zimmerman', 'Ex-Microsoft founders turned a Sony-published platformer studio into the maker of Sly Cooper, inFamous and Ghost of Tsushima; after Ghost of Yōtei, co-founder Brian Fleming handed the studio to new heads in January 2026. Sucker Punch was founded in October 1997 by former Microsoft staff including Brian Fleming and Chris Zimmerman. It built the Sly Cooper trilogy for Sony, moved to open-world action with inFamous, and was acquired by Sony in August 2011. The studio releases a new game roughly every five years, and its Ghost games are its biggest sellers.', 'confirmed', NULL, NULL),
	('7eb12090-a99b-44d4-9c27-13885b5ebf71', 'policy', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '1999-01-01', 'year', 'First game, Rocket: Robot on Wheels, published by Ubisoft', NULL, 'confirmed', NULL, NULL),
	('5f56f21a-7d97-4a12-a230-c30faf42af07', 'launch', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2002-01-01', 'year', 'Sly Cooper launches with Sony as publisher', NULL, 'confirmed', NULL, NULL),
	('ecd027ab-5c46-4a60-899f-eb8393114db6', 'policy', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2009-01-01', 'year', 'inFamous, the studio''s first open-world game and first new IP in years', NULL, 'confirmed', NULL, NULL),
	('7d4610b7-e26a-4800-b43d-7ff8ae3d1fa8', 'acquisition', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2011-08-02', 'day', 'Sony acquires Sucker Punch (Aug 2); founders keep day-to-day control', NULL, 'confirmed', NULL, NULL),
	('feeb4942-e126-4578-b27f-831c3ec35586', 'layoffs', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2014-03-01', 'month', 'Lead designer Jaime Griesemer leaves in March; Sony confirms layoffs in August', NULL, 'confirmed', NULL, NULL),
	('3f0a9734-96c1-4107-b13a-0c7a651e02b0', 'delay', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2020-01-01', 'year', 'Ghost of Tsushima ships after a COVID delay; the studio''s longest project, at six years', NULL, 'confirmed', NULL, NULL),
	('d8442f24-d40d-413f-8b5e-9c9c90f801e3', 'reveal', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2021-01-01', 'year', 'Ghost of Tsushima film announced with Chad Stahelski directing; still in development', NULL, 'confirmed', NULL, NULL),
	('e1f64705-f060-4165-b8c7-828a6ba0adcc', 'reveal', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2024-05-01', 'month', 'Tsushima PC port by Nixxes (May); Ghost of Yōtei announced (Sep)', NULL, 'confirmed', NULL, NULL),
	('5be3fad1-52da-4416-a4d4-c852004a2e73', 'launch', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2025-10-02', 'day', 'Ghost of Yōtei launches Oct 2; 3.3M sold in its first month', NULL, 'confirmed', NULL, NULL),
	('14f6a236-6f35-4ce5-9bcd-8d443b8dc9f4', 'departure', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2025-12-16', 'day', 'Brian Fleming steps down (announced Dec 16); Jason Connell and Adrian Bentley named studio heads', NULL, 'confirmed', NULL, NULL),
	('d0b30f41-3887-4072-8257-254a3666a007', 'policy', NULL, 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2026-01-01', 'day', 'Connell and Bentley take over Jan 1; Yōtei Legends (Mar); Echoes of Sekigahara (Oct 1)', NULL, 'confirmed', NULL, NULL),
	('e85dce4e-b2d4-4ef4-9ff8-ab6138551b27', 'launch', '98966785-a949-4383-b3b6-2f781c7b8e70', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{65229897-8b71-4326-907c-e328cebad73d}', '1998-12-01', 'month', 'Baldur''s Gate releases', 'Development 1995–Dec 1998. The case file marks development start years as approximate. Engine: Infinity Engine. Led by: James Ohlen (lead designer). Veteran leads on staff at release: 5 / 8. Studios operating under the BioWare name at release: 1. Why this Flop Risk: First game from a studio founded by doctors; no prior RPG credits. Licensed D&D rules kept it anchored to what the audience knew. Award: RPG of the Year, multiple outlets. Players: Beloved; a genre reference point. Sales: 2M+ copies. Chart figure: 2.8M lifetime (2015). DLC: Tales of the Sword Coast (1999). Director after: James Ohlen stayed until 2018. Aftermath: Studio grows; sequel greenlit immediately. Metacritic 91. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('60f11fc0-c21a-4213-9d06-fa2e730bd5b0', 'review', '98966785-a949-4383-b3b6-2f781c7b8e70', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '1998-12-01', 'month', 'Metacritic 91', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('5ca32051-d50a-4a8f-97ce-c33ff53c6dde', 'launch', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{65229897-8b71-4326-907c-e328cebad73d}', '2000-09-01', 'month', 'Baldur''s Gate II releases', 'Development 1998–Sep 2000. The case file marks development start years as approximate. Engine: Infinity Engine. Led by: James Ohlen (lead designer). Veteran leads on staff at release: 7 / 8. Studios operating under the BioWare name at release: 1. Why this Flop Risk: Same team, same engine, clear mandate: more of what worked. Award: RPG of the Year, multiple outlets. Players: Still ranked among the best CRPGs. Sales: Strong. Chart figure: 2M+ lifetime (2005). DLC: Throne of Bhaal expansion (2001). Director after: James Ohlen stayed until 2018. Aftermath: BioWare becomes the top Western RPG studio. Metacritic 95. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('7b31eb71-723f-44b1-ad0e-67433931c19b', 'review', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2000-09-01', 'month', 'Metacritic 95', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('bd776fd7-3a30-46f7-989b-3ee35813facf', 'launch', 'a9120f7b-060a-466a-b02a-1f8013628a76', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{0202de2e-9079-4cb0-a4b8-2798c2d5b97d}', '2003-07-01', 'month', 'Knights of the Old Republic releases', 'Development 2000–Jul 2003. The case file marks development start years as approximate. Engine: Odyssey Engine. Led by: Casey Hudson (director). Veteran leads on staff at release: 8 / 8. Studios operating under the BioWare name at release: 1. Why this Flop Risk: Set 4,000 years before the films, giving the team freedom without breaking canon. Core Baldur''s Gate team moved over intact. Award: Game Developers Choice Game of the Year. Players: Multiple Game of the Year awards. Sales: Strong; Xbox system-seller. Chart figure: 3.2M lifetime (2007). DLC: None; sequel handed to Obsidian. Director after: Casey Hudson stayed and led Mass Effect. Aftermath: Sequel handed to Obsidian; BioWare moves to new IP. Metacritic 93. Approximate Metacritic average. The case file face-off also prints 93.', 'confirmed', NULL, NULL),
	('1b15ffc8-8fe0-41d9-8af9-35c3fd567bd8', 'review', 'a9120f7b-060a-466a-b02a-1f8013628a76', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2003-07-01', 'month', 'Metacritic 93', 'Approximate Metacritic average. The case file face-off also prints 93.', 'confirmed', NULL, NULL),
	('265e6785-3d3b-4830-898f-0c96c1503493', 'launch', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{80ff10cd-6a9e-4a9b-a0e2-93a7081ce0e5}', '2005-04-01', 'month', 'Jade Empire releases', 'Development 2001–Apr 2005. The case file marks development start years as approximate. Engine: Odyssey Engine. Led by: Kevin Martens (lead designer). Veteran leads on staff at release: 8 / 8. Studios operating under the BioWare name at release: 1. Why this Flop Risk: New IP and real-time combat the team hadn''t shipped before. Xbox exclusive at launch limited the audience. Players: Liked, not loved. Sales: Modest. Chart figure: 500K in 2 months, below expectations. DLC: Special Edition re-release only. Aftermath: No sequel. Metacritic 89. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('02b22a36-41fb-469c-a563-d30ed4600102', 'review', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2005-04-01', 'month', 'Metacritic 89', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('c5f9ba18-1be6-44e3-ba76-4af627327337', 'launch', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{0202de2e-9079-4cb0-a4b8-2798c2d5b97d}', '2007-11-01', 'month', 'Mass Effect releases', 'Development 2004–Nov 2007. The case file marks development start years as approximate. Engine: Unreal Engine 3. Led by: Casey Hudson (director). Veteran leads on staff at release: 8 / 8. Studios operating under the BioWare name at release: 2. Why this Flop Risk: New IP with technical problems (elevators, texture pop-in). Founders and lead writers all in place. Award: RPG of the Year, multiple outlets. Players: Launched a trilogy fanbase. Sales: Strong. Chart figure: 1.6M in 6 weeks. DLC: Bring Down the Sky, Pinnacle Station. Director after: Casey Hudson stayed for ME2 and ME3. Aftermath: EA acquires BioWare as it ships. Metacritic 91. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('aedaa3c2-2841-4546-98ee-dbe67f21d3af', 'review', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2007-11-01', 'month', 'Metacritic 91', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('e245edf4-ef06-4494-963c-ce42248fae1e', 'launch', '9be43adb-fd71-4739-8d4a-acefa03326a6', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{3eb7cdfc-0d29-4981-aa63-9039a68d66c5,ee6ac62e-1d3e-4868-beac-51acf8f0c8ee,dc0632e9-bbe0-4d0d-93cd-7ff5159e2ca9}', '2009-11-01', 'month', 'Dragon Age: Origins releases', 'Development 2004–Nov 2009. The case file marks development start years as approximate. Engine: Eclipse Engine. Led by: Dan Tudge (director), Mike Laidlaw, David Gaider. Veteran leads on staff at release: 8 / 8. Studios operating under the BioWare name at release: 4. Why this Flop Risk: Five-plus years of development and engine trouble. Built by the Baldur''s Gate veterans as its spiritual successor. Award: RPG of the Year, multiple outlets. Players: Fan favorite of the series. Sales: 3M+ copies. Chart figure: 3.2M in 3 months. DLC: Awakening expansion plus story DLC. Director after: Mike Laidlaw stayed through Inquisition. Aftermath: Franchise established; sequel fast-tracked. Metacritic 91. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('0e15e21b-3d30-4968-a152-1f579afe9571', 'review', '9be43adb-fd71-4739-8d4a-acefa03326a6', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2009-11-01', 'month', 'Metacritic 91', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('83696ef9-a4f8-42b6-8b82-544261c84aa8', 'launch', '8fea6c0d-c340-438a-919b-7f11cb6491b1', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{0202de2e-9079-4cb0-a4b8-2798c2d5b97d}', '2010-01-01', 'month', 'Mass Effect 2 releases', 'Development 2008–Jan 2010. The case file marks development start years as approximate. Engine: Unreal Engine 3. Led by: Casey Hudson (director). Veteran leads on staff at release: 8 / 8. Studios operating under the BioWare name at release: 4. Why this Flop Risk: Shifted toward shooter combat, but the same leads stayed and the story focus held. Award: D.I.C.E. Game of the Year; BAFTA Best Game. Players: Widely called the series peak. Sales: Strong. Chart figure: 2M+ shipped in 2 weeks. DLC: Lair of the Shadow Broker, Arrival and more. Director after: Casey Hudson stayed for ME3. Aftermath: BioWare at its commercial high point. Metacritic 96. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('40524e1b-a877-4789-87a0-64b937a608b2', 'review', '8fea6c0d-c340-438a-919b-7f11cb6491b1', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2010-01-01', 'month', 'Metacritic 96', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('40bb31a0-51b8-4978-baca-2af8ee0283dd', 'launch', '80eb5261-ecb3-467d-9463-a36e227df3d1', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{ee6ac62e-1d3e-4868-beac-51acf8f0c8ee}', '2011-03-01', 'month', 'Dragon Age II releases', 'Development 2010–Mar 2011. The case file marks development start years as approximate. Engine: Lycium Engine. Led by: Mike Laidlaw (creative director). Veteran leads on staff at release: 8 / 8. Studios operating under the BioWare name at release: 5. Why this Flop Risk: Built in roughly 16 months to hit an EA date. Reused dungeons, a single city, new art style and combat. Lead writer''s public reply to a fan complaint about romances became a flashpoint. Players: Heavy user backlash. Sales: Below Origins. Chart figure: 2M+ in 2 months. DLC: Legacy, Mark of the Assassin; Exalted March expansion cancelled. Director after: Mike Laidlaw stayed through Inquisition. Aftermath: Expansion cancelled; team regroups for Inquisition. Metacritic 82. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('0d16febf-7fed-46f0-9a8f-15aaf5dae616', 'review', '80eb5261-ecb3-467d-9463-a36e227df3d1', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2011-03-01', 'month', 'Metacritic 82', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('7a3c3290-9c8c-4d9f-80a6-3f944af34c46', 'launch', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{0202de2e-9079-4cb0-a4b8-2798c2d5b97d,dd5d5df1-3ade-44ee-adbf-1fa42aa69a0f}', '2012-03-01', 'month', 'Mass Effect 3 releases', 'Development 2010–Mar 2012. The case file marks development start years as approximate. Engine: Unreal Engine 3. Led by: Casey Hudson (director). Veteran leads on staff at release: 7 / 8. Studios operating under the BioWare name at release: 5. Why this Flop Risk: Lead writer Drew Karpyshyn left before launch; the script leaked. Multiplayer and day-one DLC added under EA pressure. Studio initially defended the ending as artistic integrity. Award: Best RPG, Spike VGAs. Players: Ending backlash forced a free Extended Cut. Sales: Strong. Chart figure: 3.5M shipped in month 1; 6M+ later. DLC: Free Extended Cut, Leviathan, Omega, Citadel. Director after: Casey Hudson left ~22 months later. Aftermath: Founders Muzyka and Zeschuk retire later in 2012. Metacritic 89. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('19038d28-d783-430e-a8cb-a7c432a3e338', 'review', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2012-03-01', 'month', 'Metacritic 89', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('0fb8144e-23b6-4cbc-bf3b-2cf2f1b34e39', 'launch', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{ee6ac62e-1d3e-4868-beac-51acf8f0c8ee,dc0632e9-bbe0-4d0d-93cd-7ff5159e2ca9}', '2014-11-01', 'month', 'Dragon Age: Inquisition releases', 'Development 2011–Nov 2014. The case file marks development start years as approximate. Engine: Frostbite 3. Led by: Mike Laidlaw (creative director). Veteran leads on staff at release: 4 / 8. Studios operating under the BioWare name at release: 3. Why this Flop Risk: Forced onto Frostbite, an engine built for shooters, across two console generations. Franchise leads Laidlaw and Gaider still in charge. Award: Game of the Year, The Game Awards. Players: Well received; later criticized for filler quests. Sales: BioWare''s best launch at the time. Chart figure: 12M+ lifetime (2024). DLC: Jaws of Hakkon, The Descent, Trespasser. Director after: Mike Laidlaw left ~3 years later. Aftermath: Casey Hudson already gone; DA4 work begins. Metacritic 89. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('3ec801b5-0ed5-417f-9d62-08599ec681c5', 'review', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2014-11-01', 'month', 'Metacritic 89', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('ab7e6e03-c7c1-4730-828c-e1dc939e10f8', 'launch', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{ece19393-1ba2-499d-ade0-f2a15e3b2a0c}', '2017-03-01', 'month', 'Mass Effect: Andromeda releases', 'Development 2012–Mar 2017. The case file marks development start years as approximate. Engine: Frostbite 3. Led by: Mac Walters (creative director). Veteran leads on staff at release: 4 / 8. Studios operating under the BioWare name at release: 3. Co-developer: BioWare Montreal. Why this Flop Risk: Handed to BioWare Montreal, which had never led a mainline game. Procedural-planet plan scrapped; most of the game built in about 18 months. Writing and animation widely mocked at launch. Players: Animation backlash went viral. Sales: Below expectations. Units not disclosed. DLC: Story DLC cancelled; patches only. Aftermath: Series shelved; Montreal folded into Motive. Metacritic 76. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('8cd250fb-ead5-4343-966a-b18ea0477b38', 'review', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2017-03-01', 'month', 'Metacritic 76', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('de93b285-f4cb-48d7-8937-76028dc81b97', 'launch', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{501566f3-6f84-4ab7-a3b9-48291bf721ea}', '2019-02-01', 'month', 'Anthem releases', 'Development 2012–Feb 2019. The case file marks development start years as approximate. Engine: Frostbite 3. Led by: Jonathan Warner (director). Veteran leads on staff at release: 2 / 8. Studios operating under the BioWare name at release: 2. Why this Flop Risk: EA live-service mandate for a story-RPG studio. Concept churn for years; largely assembled in its last 18 months. No one on the team had shipped a looter shooter. Players: Player base collapsed within months. Sales: Not disclosed; missed EA''s 5–6M target. DLC: Cataclysm event; Anthem NEXT cancelled. Aftermath: Anthem NEXT cancelled 2021; servers shut off January 12, 2026. Metacritic 57. Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('e0eca412-383a-4b14-96cf-bf9235de59e7', 'review', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2019-02-01', 'month', 'Metacritic 57', 'Approximate Metacritic average.', 'confirmed', NULL, NULL),
	('ae419e10-3d56-4f1d-8026-934ef9a8cdc6', 'launch', '5dcc1411-220a-4639-8afa-d8ece849f930', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{972facee-b453-491d-a4b9-2c078fa07a7b,261458b8-a990-4ffa-bb66-19d923c061c4}', '2024-10-01', 'month', 'Dragon Age: The Veilguard releases', 'Development 2015–Oct 2024. The case file marks development start years as approximate. Engine: Frostbite. Led by: Corinne Busche (director), John Epler. Veteran leads on staff at release: 0 / 8. Studios operating under the BioWare name at release: 2. Why this Flop Risk: Laidlaw, Gaider, Darrah and most of the original team gone; original version scrapped in 2017. Turned into a live-service game, then turned back to single-player. Art style, action combat and companion writing broke from the series; therapy-style dialogue was a common complaint. Review-code controversy and dismissal of critics before launch. Players: Steam 79% at launch, about 68% now. The case file does not date the later figure.. Sales: ~1.5M players in the launch quarter, roughly half of EA''s target. Stored as players, not units sold. DLC: None released. Director after: Corinne Busche left ~3 months later. Aftermath: Director left; EA restructured BioWare and moved the Dragon Age team off. Critic score 82. The scorecard stores 82. The face-off prints ~82.', 'confirmed', NULL, NULL),
	('2912cf35-df18-4a6b-a980-87178758e591', 'review', '5dcc1411-220a-4639-8afa-d8ece849f930', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '{}', '2024-10-01', 'month', 'Metacritic 82', 'The scorecard stores 82. The face-off prints ~82.', 'confirmed', NULL, NULL),
	('4540eabe-9668-4f96-b8e2-5a58a7baef6b', 'baseline', 'bb2a0600-05ad-45aa-80b5-fccae3c64aa4', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{24d0773d-3fab-4da2-9e06-94b6f1fba8ac,818e1f49-3bc1-4834-9944-f34797087ff7}', '2006-01-01', 'year', 'Epic-era baseline: Gears of War', 'Released 2006. Development start is not given. Led by: Bleszinski (creator in charge). Rod Fergusson produced the original trilogy.. Aftermath: Context only. The original trilogy averaged 93 on Metacritic. Metacritic 94. Epic-era baseline. Not scored. Metacritic as compiled by Vandal (October 2026). The case file does not score this game. It is Epic-era context.', 'confirmed', NULL, NULL),
	('fb0b62ad-453f-4336-ba76-76bc95aa7c26', 'baseline', 'c9db5d0a-4d32-42df-9605-6c8938887611', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7}', '2008-01-01', 'year', 'Epic-era baseline: Gears of War 2', 'Released 2008. Development start is not given. Led by: Rod Fergusson produced the original trilogy.. Aftermath: Context only. Critic score 93. Epic-era baseline. Not scored. The case file does not score this game. It is Epic-era context.', 'confirmed', NULL, NULL),
	('0f64e9a1-54b4-49b4-946e-883a654098f4', 'baseline', '87c1bab3-def0-4c38-a898-b83993b634ab', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7}', '2011-01-01', 'year', 'Epic-era baseline: Gears of War 3', 'Released 2011. Development start is not given. Led by: Rod Fergusson produced the original trilogy.. Aftermath: Context only. Critic score 91. Epic-era baseline. Not scored. The case file does not score this game. It is Epic-era context.', 'confirmed', NULL, NULL),
	('bf92816d-631e-4592-8da8-484507f7e92f', 'baseline', 'e491d770-68b2-44fb-9192-942d004f5e6b', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2013-01-01', 'year', 'Epic-era baseline: Gears of War: Judgment', 'Released 2013. Development start is not given. Co-developer: People Can Fly. Aftermath: Context only. Critic score 79. Epic-era baseline. Not scored. Built by People Can Fly. Platform is not stated on the scorecard. The case file does not score this game. It is Epic-era context.', 'confirmed', NULL, NULL),
	('6ec2e1ee-0cee-45dc-98f2-388cd543795d', 'launch', '4b61b788-9671-40ac-8989-770a045e5695', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7}', '2015-08-01', 'month', 'Gears of War: Ultimate Edition releases', 'Development 2014–Aug 2015. The case file marks development start years as approximate. Engine: Unreal Engine 3. Led by: Rod Fergusson (studio head). Why this Flop Risk: Remaster of the 2006 original, used to train a new studio on Gears. Fergusson, the trilogy''s producer, ran the studio. Sales: Not disclosed DLC: None. Aftermath: Studio renamed The Coalition two months earlier; Gears 4 in production. Metacritic 82. Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('da9ebd03-d58f-4a07-a7c5-d6e53ea9c178', 'review', '4b61b788-9671-40ac-8989-770a045e5695', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2015-08-01', 'month', 'Metacritic 82', 'Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('762e4582-7eef-4b0c-a689-e9bee0de54e7', 'launch', 'b8abc55b-357f-499f-9aea-0e5bc17fd343', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7,24d0773d-3fab-4da2-9e06-94b6f1fba8ac}', '2016-10-01', 'month', 'Gears of War 4 releases', 'Development 2014–Oct 2016. The case file marks development start years as approximate. Engine: Unreal Engine 4. Led by: Rod Fergusson (studio head). Why this Flop Risk: First new Gears from a new team; Bleszinski and most of Epic''s Gears team were gone. New cast (JD, Kait, Del) with Marcus as support. Critics called it a safe, well-made return. Sales: Outsold Gears 5 at UK retail 4.5×; about half of Gears 5''s launch players DLC: Multiplayer maps and modes. Aftermath: Studio grows to lead Gears; Gears 5 greenlit. Metacritic 84. Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('7fac5aa5-cd57-4c09-b684-8aa0301ac085', 'review', 'b8abc55b-357f-499f-9aea-0e5bc17fd343', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2016-10-01', 'month', 'Metacritic 84', 'Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('a3e3ab9c-5227-49c9-8b54-760eb1e59125', 'launch', '873f30db-91ad-44ac-a2da-250067c5be58', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7}', '2019-09-01', 'month', 'Gears 5 releases', 'Development 2016–Sep 2019. The case file marks development start years as approximate. Engine: Unreal Engine 4. Led by: Rod Fergusson (studio head). Why this Flop Risk: Dropped "of War" from the title and made Kait the lead. Removed all smoking from the series after a partnership with an anti-tobacco group. Open hub areas, day-one Game Pass, multiplayer microtransactions. Sales: 3M+ players launch weekend, driven by $1 Game Pass deals; UK retail far below earlier games DLC: Hivebusters expansion (2020). Aftermath: Fergusson leaves for Blizzard five months later. Metacritic 84. Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('33158cc2-50cc-46c6-954a-4c9421950d84', 'review', '873f30db-91ad-44ac-a2da-250067c5be58', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2019-09-01', 'month', 'Metacritic 84', 'Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('ed638dd8-aa4d-4cb0-aed7-a5215533d2ad', 'launch', '2cccb36f-621b-4d44-a2d0-00bd7a492c5e', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{818e1f49-3bc1-4834-9944-f34797087ff7,451e12bd-c601-48ba-a073-461936063545}', '2020-04-01', 'month', 'Gears Tactics releases', 'Development 2017–Apr 2020. The case file marks development start years as approximate. Engine: Unreal Engine 4. Led by: Co-developed with Splash Damage. Co-developer: Splash Damage. Why this Flop Risk: Genre switch to turn-based tactics, built largely by Splash Damage. Fergusson left two months before launch. Sales: Not disclosed DLC: None. Aftermath: No sequel announced; Mike Crump becomes studio head. Metacritic 80. Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('5cb3800e-9f5b-4c8e-9e6a-7eee6d34de22', 'review', '2cccb36f-621b-4d44-a2d0-00bd7a492c5e', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2020-04-01', 'month', 'Metacritic 80', 'Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('3a1eecaf-e046-4a98-a8cc-6a1c048f7600', 'launch', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{451e12bd-c601-48ba-a073-461936063545}', '2025-08-01', 'month', 'Gears of War: Reloaded releases', 'Development 2024–Aug 2025. The case file marks development start years as approximate. Engine: Unreal Engine 5. Led by: Mike Crump (studio head). Co-developer: Sumo Digital, Disbelief. Why this Flop Risk: Second remaster of the same 2006 game, outsourced to two support studios. First Gears on PlayStation, part of Xbox''s multiplatform push. Sales: 1M+ players; tracked weak on PS5 DLC: None. Aftermath: Critics called it dated and buggy; attention shifts to E-Day. Metacritic 79. Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('2cc06b7b-8d37-4f2f-920d-d830c9de082d', 'review', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2025-08-01', 'month', 'Metacritic 79', 'Metacritic as compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('ca357563-2fcd-4cba-82d2-469bad8f552e', 'launch', 'b64e2c94-09df-4270-8f06-17dcb9300641', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{451e12bd-c601-48ba-a073-461936063545}', '2026-10-06', 'day', 'Gears of War: E-Day releases', 'Development 2020–October 6, 2026. The case file marks development start years as approximate. Engine: Unreal Engine 5. Led by: Mike Crump (studio head). Co-developer: People Can Fly. Why this Flop Risk: Prequel with young Marcus and Dom, a return to the original''s horror tone. Co-developed with People Can Fly, which made Judgment (79). Story director laid off the week the game went gold amid Xbox''s "Reset" cuts. Sales: Not yet reported; #1–2 Xbox seller at Amazon and Best Buy at launch DLC: TBD. Aftermath: Locks April 6, 2027. Staff reportedly fear post-launch layoffs. Metacritic 87. Metacritic 87, as printed on the case file. Compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('3ba67026-9b1b-4b68-b8e8-92f6113e64c7', 'review', 'b64e2c94-09df-4270-8f06-17dcb9300641', '2fe5cd26-6e6d-42fe-9157-903417faff45', '{}', '2026-10-06', 'day', 'Metacritic 87', 'Metacritic 87, as printed on the case file. Compiled by Vandal (October 2026).', 'confirmed', NULL, NULL),
	('73969ff5-c410-4d83-aad5-14a3899f141d', 'review', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2020-11-12', 'day', 'Metacritic 85', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('b31bfff1-8c90-4252-b0e8-1defe698dfbe', 'launch', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{d8bb2d87-c629-459d-bf63-3ddbf48e0d76}', '2007-09-25', 'day', 'Halo 3 releases', 'Development 2004–Sep 2007. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Joseph Staten (story writer); no single director named in sources. Why this Flop Risk: Co-founder Jason Jones was on sabbatical after Halo 2 and the team initially lacked creative direction (Wikipedia) Story drafted by committee after Joseph Staten stepped away for a period; Martin O''Donnell objected to dropped plot threads Third mainline Halo from the same studio on the same platform Public multiplayer beta drew 800,000+ players four months before launch Award: Time Game of the Year 2007. Sales: $170M US first day; 8.1M by Jan 2008; 14.5M by 2012 DLC: Heroic, Legendary, Mythic and Mythic II map packs; free Cold Storage map. Aftermath: Bungie announced its split from Microsoft days later (Oct 2007), with Microsoft keeping the Halo IP Metacritic 94. The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('40e810f3-9b21-409e-9b3a-9c43fb153fde', 'review', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2007-09-25', 'day', 'Metacritic 94', 'The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('6d730c37-6dc7-4c08-8a10-3f1039c64a5c', 'launch', '9e63a996-7346-4494-acd2-aee4058410b3', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{d8bb2d87-c629-459d-bf63-3ddbf48e0d76}', '2009-09-22', 'day', 'Halo 3: ODST releases', 'Development 2008–Sep 2009. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Joseph Staten (director/writer). Why this Flop Risk: Conceived as a downloadable expansion (''Halo 3: Recon''), grew into a standalone game in ~14 months of production Microsoft''s decision to sell it at full $60 price was not public until E3 2009 and drew value criticism No Master Chief; noir, slower-paced tone departed from the series formula Award: Spike VGA Best Original Score 2009. Sales: 2.5M in two weeks; 3M worldwide by Nov 2009 (Microsoft) DLC: Bundled Halo 3 multiplayer maps and Firefight mode. Aftermath: Bungie moved on to Halo: Reach, its final Halo game Critic score 83. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('67154825-b5a5-440d-8d29-871337bec0e2', 'review', '9e63a996-7346-4494-acd2-aee4058410b3', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2009-09-22', 'day', 'Metacritic 83', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('05756158-63d3-4333-baa5-7a7a114d9743', 'launch', 'b4d45472-b20c-4db9-86b7-1b503a407529', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{8d6b78ce-8b89-4053-bc97-ced14b4b70d1}', '2010-09-14', 'day', 'Halo: Reach releases', 'Development 2007–Sep 2010. The case file marks development start years as approximate. Engine: Proprietary in-house engine (redesigned). Led by: Marcus Lehto (creative director). Co-developer: In-house; Certain Affinity on Defiant Map Pack. Why this Flop Risk: Dedicated team led by Marcus Lehto and Christian Allen, formed after Halo 3 Engine redesigned but genre and franchise unchanged Beta (May 2010) drew 2.7M+ players, over 3x Halo 3''s trial Award: Spike VGA Best Multiplayer. Sales: $200M first day; 4.7M units by Sep 2011 DLC: Noble Map Pack (Nov 2010), Defiant Map Pack (Mar 2011). Aftermath: Bungie left Halo for Destiny under its April 2010 Activision publishing deal Critic score 91. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('c1cd56bf-7103-4f96-9af9-f7410b00e71e', 'review', 'b4d45472-b20c-4db9-86b7-1b503a407529', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2010-09-14', 'day', 'Metacritic 91', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('7e1deebb-c913-4816-8cef-2f3321678443', 'launch', '4adf1769-ba19-4054-b2fb-d8aeb252af6b', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{5d3076d0-f864-4a61-bcb0-a2290e4e4f35}', '2014-09-09', 'day', 'Destiny releases', 'Development 2010–Sep 2014. The case file marks development start years as approximate. Engine: Proprietary engine built alongside the game. Led by: Jason Jones (project lead). Why this Flop Risk: Writer Joseph Staten''s exit was announced Sept 2013; composer Marty O''Donnell said he was fired without cause in April 2014, five months before launch Activision''s 10-year deal (contract leaked 2012) required a yearly release cadence; Kotick called it a $500M bet in May 2014 New IP and first shared-world loot shooter for a team known for Halo Beta drew 4.6M players, the biggest of the console generation (Activision) Sales: $325M in first five days; $500M shipped to retail day one (Activision) DLC: The Dark Below, House of Wolves, The Taken King, Rise of Iron. Aftermath: Kotaku later reported a July 2013 story reboot; Bungie moved to Destiny 2 with a 2016 development reboot Critic score 76. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('a08eb93f-9e0f-4d8d-b2b4-5fc6dd339064', 'review', '4adf1769-ba19-4054-b2fb-d8aeb252af6b', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2014-09-09', 'day', 'Metacritic 76', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('85859afc-74f4-4b34-a82d-1ad80de9e9ed', 'launch', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{942c923c-e7ad-4107-a72b-e063ff422d74,7ac2fbae-0b76-4dbf-9232-46ed5b02161e}', '2017-09-06', 'day', 'Destiny 2 releases', 'Development 2015–Sep 2017. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Luke Smith (game director); Mark Noseworthy (project lead). Why this Flop Risk: Kotaku reported (Sept 2016) a major reboot in early 2016, with Luke Smith replacing the previous director ~16 months before launch Plan renegotiated with Activision: fewer DLC drops, Eververse microtransactions to fund content Direct sequel by the same team; pre-orders exceeded Destiny 1 (Activision) Sales: Not disclosed; Activision called it 2017''s biggest console launch to date; 1M+ concurrent players 8 days running (Bungie) Steam, as printed: — (PC launched on Battle.net). DLC: Curse of Osiris (MC 57), Warmind (MC 63). Aftermath: Year-one DLC was poorly received; Forsaken was positioned as the course correction Critic score 85. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('e981aacd-9d9f-4d09-b5f4-a63ad5bee7ac', 'review', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2017-09-06', 'day', 'Metacritic 85', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('a1abd0c8-bd54-4ba1-bddf-9c44f1dd2c37', 'launch', '045df4f7-2428-4ad8-8dfa-9d220cfd70e6', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{38b806ac-3b5c-41cd-bdb4-0df71a315c37}', '2018-09-04', 'day', 'Destiny 2: Forsaken releases', 'Development 2017–Sep 2018. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Scott Taylor (director). Why this Flop Risk: Built as a direct response to criticism of Destiny 2''s first year (Wikipedia) Preceding DLCs scored poorly (Curse of Osiris 57, Warmind 63 on Metacritic), souring sentiment Still under Activision''s publishing deal and release cadence Sales: Not disclosed; Activision said it was not ''performing as well'' as hoped, Bungie disputed this DLC: Annual Pass seasons (Black Armory, Joker''s Wild, Penumbra). Aftermath: Bungie and Activision split in Jan 2019; Bungie took over Destiny publishing Critic score 82. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('127d5fdb-b99f-4862-b6b0-2fcb2871dd8b', 'review', '045df4f7-2428-4ad8-8dfa-9d220cfd70e6', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2018-09-04', 'day', 'Metacritic 82', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8b99c493-61c5-459c-b418-eb157ac09e58', 'launch', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{1558ee12-2090-4fe1-b128-cbf938c7cb9b}', '2022-02-22', 'day', 'Destiny 2: The Witch Queen releases', 'Development 2020–Feb 2022. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Joe Blackburn (director). Why this Flop Risk: Delayed ~3 months (Nov 2021 to Feb 2022), citing COVID-19 and a crowded release window Self-published by Bungie; Sony acquisition announced three weeks before launch 1M+ pre-orders by Feb 2, 2022, on track to be the most pre-ordered Destiny 2 expansion (Bungie) Sales: Not disclosed; 1M+ pre-orders (Bungie, Feb 2022) Steam, as printed: 289,895 peak (Feb 2022). DLC: Seasons of the Risen, Haunted, Plunder, Seraph. Aftermath: Sony''s $3.6B acquisition closed July 2022 Critic score 87. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('d683035c-839f-4d80-8f2a-ffb8dc3716c8', 'review', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2022-02-22', 'day', 'Metacritic 87', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('40f54143-b12b-4bb8-b978-95d770380e98', 'launch', 'a5d23888-23d5-4492-991e-fb45fca728f5', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{1558ee12-2090-4fe1-b128-cbf938c7cb9b}', '2023-02-28', 'day', 'Destiny 2: Lightfall releases', 'Development 2020–Feb 2023. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Joe Blackburn (director). Why this Flop Risk: Pushed from late 2022 to early 2023 by the Witch Queen delay First expansion after Sony''s acquisition closed; no reported Sony mandate Same director and team as the well-received Witch Queen Sales: Not disclosed; Destiny 2 2023 revenue reportedly ~45% below internal projections Steam, as printed: 300K+ peak (2023). DLC: Seasons of Defiance, the Deep, the Witch, the Wish. Aftermath: Parsons later called it a ''quality miss''; ~100 layoffs in Oct 2023 Critic score 69. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('3d2fb04e-9e1b-4cb6-b4d0-6ea6f74c8fda', 'review', 'a5d23888-23d5-4492-991e-fb45fca728f5', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2023-02-28', 'day', 'Metacritic 69', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('1a375cb8-746f-4db4-932f-ff402acfb9be', 'launch', '06d75d3f-290f-4620-abbd-950ebd045291', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{1558ee12-2090-4fe1-b128-cbf938c7cb9b,fd9b5e43-3a68-4ecf-8369-331ddff5e211,bd9e90c2-368b-4d29-8208-89c51c6417bb}', '2024-06-04', 'day', 'Destiny 2: The Final Shape releases', 'Development 2021–Jun 2024. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Joe Blackburn, Tyson Green, Catarina Macedo (directors). Why this Flop Risk: ~100 layoffs in Oct 2023; Bloomberg reported the expansion slipped from Feb to June 2024 (confirmed Nov 2023) 2023 Destiny 2 revenue reportedly ~45% below projections; further cuts rumored before launch Finale of a 10-year saga by the established Destiny team Post-Lightfall sentiment was low heading into the reveal cycle Sales: Not disclosed; called Destiny 2''s most successful expansion (TechRadar) Steam, as printed: 300K+ peak; dropped ~90% within weeks. DLC: Episodes: Echoes, Revenant, Heresy. Aftermath: 220 laid off and 155 roles moved to SIE less than two months later (July 2024) Critic score 90. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8825cbb1-6fa0-47bb-beaa-725fe9a9b0e2', 'review', '06d75d3f-290f-4620-abbd-950ebd045291', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2024-06-04', 'day', 'Metacritic 90', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('7a2b312f-1bac-40d2-89a8-76c377529926', 'launch', '20493ca8-1849-4979-bacb-d5fb81b511a9', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{fd9b5e43-3a68-4ecf-8369-331ddff5e211}', '2025-07-15', 'day', 'Destiny 2: The Edge of Fate releases', 'Development 2023–Jul 2025. The case file marks development start years as approximate. Engine: Proprietary in-house engine. Led by: Tyson Green (director). Why this Flop Risk: Followed July 2024 cuts of 220 roles (including senior leadership) and 155 roles moved to SIE Bungie switched to two shorter expansions per year; built during the 2024-25 SAG-AFTRA strike Reset power to 10 and added Portal, Armor 3.0 and gear tiers, previewed as the biggest change since launch (PC Gamer) Steam player count fell ~90% within weeks of The Final Shape Sales: Not disclosed; Sony booked a $204M Destiny 2 impairment in Nov 2025 Steam, as printed: ~99K launch-day peak, lowest for any expansion. DLC: Ash & Iron (free update); Renegades (Dec 2025). Aftermath: Director Tyson Green said the approach ''didn''t work''; Destiny 2 content updates ended June 2026 Critic score 62. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('5a1f1a22-78ae-49b1-9850-9e378f1bcb8c', 'review', '20493ca8-1849-4979-bacb-d5fb81b511a9', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2025-07-15', 'day', 'Metacritic 62', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('35042983-740e-44a2-87dc-a494bf6a5bb0', 'launch', '5141faf9-f68c-45c7-9d65-6442c68b137e', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{1826ecec-7a5d-4b0e-a952-470b7f559fff}', '2026-03-05', 'day', 'Marathon releases', 'Development 2020–Mar 2026. The case file marks development start years as approximate. Led by: Joe Ziegler (game director). Why this Flop Risk: Original director Chris Barrett removed (reported Mar 2024) and fired; CEO Pete Parsons left Aug 2025 Delayed to 2025 amid Oct 2023 layoffs, then indefinitely in June 2025 after an underwhelming alpha, with tone and visual overhaul May 2025 art-plagiarism confirmation; Sony said it would take more control of Bungie (Aug 2025) Bungie''s first extraction shooter; later tests drew more positive feedback, Server Slam peaked at 143K on Steam Sales: ~1.2M copies, ~$55M gross by Mar 25, 2026 (Alinea est.); VGC estimated 2M+ by July 2026 Steam, as printed: <87K launch-day peak; Server Slam 143.3K. DLC: Seasons 1-2; Symbiosis update (PvE mode) slated for Dec 2026. Aftermath: Bungie admitted it missed player targets; director Ziegler left July 2026; game pivoting to a broader survival game OpenCritic 81. The case-file face-off labels this figure OpenCritic.', 'confirmed', NULL, NULL),
	('2b010a54-90da-43a6-9762-f87e3e0f2507', 'review', '5141faf9-f68c-45c7-9d65-6442c68b137e', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '{}', '2026-03-05', 'day', 'Metacritic 81', 'The case-file face-off labels this figure OpenCritic.', 'confirmed', NULL, NULL),
	('186a337f-00be-48dd-adcb-bd275addd26d', 'launch', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{adcab706-74af-4fbb-a949-ae8e2a7a48c4}', '2007-11-05', 'day', 'Call of Duty 4: Modern Warfare releases', 'Development 2005–Nov 2007. The case file marks development start years as approximate. Engine: IW 3.0. Led by: Jason West (director). Co-developer: In-house (Wii port by Treyarch, 2009). Why this Flop Risk: Founding leadership (West, Zampella) intact; ~100-person team over ~2 years (Wikipedia) Wikipedia reports Activision initially resisted leaving World War II as too risky, and a parallel new-IP prototype competed for staff Modern setting was a large tonal departure from the WWII series fans knew Pre-launch Xbox 360 multiplayer beta and PC demo; no notable negative reaction recorded Award: AIAS Overall Game of the Year; BAFTA Gameplay and Story awards. Sales: 15.7M by Nov 2013; 7M+ by Jan 2008 (top seller of 2007) DLC: Variety Map Pack (4 maps), free on PC via Nvidia sponsorship. Aftermath: Studio given large bonuses and creative control of the series in a 2007-08 contract with Activision Metacritic 94. The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('49611a9e-f6b8-4784-8216-3199245db5cd', 'review', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2007-11-05', 'day', 'Metacritic 94', 'The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('cdf726f0-32b0-4fe8-8dc7-0f23ccf8db37', 'launch', '43c3f98d-3c41-4483-9def-18946ea71239', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{adcab706-74af-4fbb-a949-ae8e2a7a48c4}', '2009-11-10', 'day', 'Call of Duty: Modern Warfare 2 releases', 'Development 2007–Nov 2009. The case file marks development start years as approximate. Engine: IW 4.0. Led by: Jason West (director). Why this Flop Risk: Same leadership and team as COD4 ''No Russian'' footage leaked before release PC version dropped dedicated servers; a petition passed 150,000 signatures in ten days and Activision''s CEO defended the call as an ''easier multiplayer experience'' (Wikipedia) Direct sequel to COD4 in tone and setting Award: GameTrailers Game of the Year 2009; AIAS Action Game of the Year. Sales: ~$310M day one; $1B+ by Jan 2010; 22.7M units by Nov 2013 (IGN) DLC: Stimulus and Resurgence map packs (2010); Campaign Remastered (2020). Aftermath: Activision fired West and Zampella four months later (March 2010) Critic score 94. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('e81c3953-5818-4fa9-a653-9c90c2ed9050', 'review', '43c3f98d-3c41-4483-9def-18946ea71239', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2009-11-10', 'day', 'Metacritic 94', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('51ea3d61-f83b-4101-b9dc-14596004fc2a', 'launch', '1a11e9a4-6839-4cd0-b405-0880813ec897', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{60284ba7-c83c-4d26-b72e-72dddb082892,ba04b2c8-1ecb-4d10-9e41-6305d7f5e1d8}', '2011-11-08', 'day', 'Call of Duty: Modern Warfare 3 releases', 'Development 2010–Nov 2011. The case file marks development start years as approximate. Engine: IW 5.0 (unofficial). Led by: Glen Schofield & Bret Robbins (directors, Sledgehammer). Co-developer: Sledgehammer Games (co-developer); Raven Software (multiplayer); Treyarch (Wii). Why this Flop Risk: West and Zampella fired March 2010; Game Informer counted at least 20 departures by April 2010, including multiple lead designers and animators who joined Respawn Activision brought in Sledgehammer and Raven mid-development; game revealed via a large leak (Kotaku, May 2011) Publisher-driven rebuild under a fixed annual date; Sledgehammer reportedly targeted a 95+ Metacritic Direct continuation of the MW trilogy, so little franchise drift Award: Spike VGA Best Shooter 2011; AIAS Action Game of the Year. Sales: $400M day one; $1B in 16 days; 26.5M by Nov 2013 (IGN) DLC: Call of Duty Elite subscription with ~20+ DLC drops (2011-12). Aftermath: Rubric miss: despite the exodus it became the series'' best seller; critics faulted lack of innovation Critic score 88. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('e25f81d4-0059-4348-a21f-ebe50607fbb4', 'review', '1a11e9a4-6839-4cd0-b405-0880813ec897', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2011-11-08', 'day', 'Metacritic 88', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('1e2bd46d-8367-4416-9351-00473850e429', 'launch', '1d514963-17af-4915-a3b2-3533929319ea', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{95f6ffe3-4619-474e-92dc-e7385b5bfe3c}', '2013-11-05', 'day', 'Call of Duty: Ghosts releases', 'Development 2011–Nov 2013. The case file marks development start years as approximate. Engine: IW 6.0. Led by: Stephen Gaghan (writer); director not disclosed. Co-developer: Neversoft (Extinction), Raven Software (multiplayer), Certain Affinity, Treyarch (Wii U). Why this Flop Risk: First Infinity Ward game built entirely by the post-2010 team, with heavy support-studio involvement Six platforms across a console transition; ''new engine'' later clarified as an upgraded IW engine; Xbox One ran at 720p and PS4 needed a day-one patch for 1080p Activision told investors to expect lower sales than Black Ops II before launch New sub-series and characters (incl. dog Riley) instead of the Modern Warfare cast Sales: 19M+ physical by Feb 2014; below Black Ops II and Activision expectations DLC: Four map packs (Onslaught, Devastation, Invasion, Nemesis) in 2014. Aftermath: Studio moved to a three-year cycle; Neversoft merged into Infinity Ward in May 2014 Critic score 78. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8b28fd5c-69b2-435a-9859-93ff87787a0d', 'review', '1d514963-17af-4915-a3b2-3533929319ea', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2013-11-05', 'day', 'Metacritic 78', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('e4f57d40-5033-4bd0-8c37-797154caf527', 'launch', 'e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{038d69ba-0f8e-42a0-83dc-4e42353b5041}', '2016-11-04', 'day', 'Call of Duty: Infinite Warfare releases', 'Development 2014–Nov 2016. The case file marks development start years as approximate. Engine: IW 7.0. Led by: Jordan Hirsh (director). Co-developer: Raven Software (assist). Why this Flop Risk: First game on Activision''s three-year cycle, giving more dev time (started 2014) Reveal trailer became the second-most-disliked YouTube video at the time (~3.96M dislikes) Space-combat sci-fi setting was far from the boots-on-the-ground identity; Activision''s CEO publicly acknowledged fans wanting ''boots-on-the-ground'' play Modern Warfare Remastered sold only in premium bundles, a publisher packaging call Sales: 1.8M US first week; ~50% below Black Ops III; Activision said it ''didn''t resonate with fans'' (Feb 2017) DLC: Four map packs in 2017 (Sabotage, Continuum, Absolution, Retribution). Aftermath: Studio assisted Sledgehammer on WWII (2017), then pivoted back to Modern Warfare Critic score 77. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('619daf02-3db0-4328-928a-827baaf65d5e', 'review', 'e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2016-11-04', 'day', 'Metacritic 77', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('e4403402-75ae-4d86-93c1-e7f8df34e537', 'launch', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{723ff351-e857-492c-a6c1-49f18006126d,63ddf178-8203-4ee9-a48a-61b81cc00579}', '2019-10-25', 'day', 'Call of Duty: Modern Warfare (2019) releases', 'Development 2016–Oct 2019. The case file marks development start years as approximate. Engine: New in-house IW engine (ray tracing, photogrammetry). Led by: Taylor Kurosaki & Jacob Minkoff (campaign directors). Co-developer: In-house with support studios (Beenox PC). Why this Flop Risk: Charlie Intel/Game Informer: ideas began before Infinite Warfare shipped; Minkoff called it ''the easiest development of my career'' New purpose-built engine was the main technical risk (MP1st) Back-to-roots reboot of Modern Warfare after the sci-fi detour Activision said the beta was the biggest in series history; minimap removal drew complaints Sales: $600M+ sell-through in 3 days; biggest digital launch in Activision history (Oct 2019) DLC: Free seasonal content, no season pass; Warzone (Mar 2020). Aftermath: Spawned Warzone; campaign directors Kurosaki and Minkoff left in May 2021 Critic score 84. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('dbd931d4-a34d-4056-a110-08f10039bcb8', 'review', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2019-10-25', 'day', 'Metacritic 84', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('fbb898d8-99f2-45b9-9f04-1323f81d45aa', 'launch', 'b52f2217-8ccd-43db-afca-77a2e907c254', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2020-03-10', 'day', 'Call of Duty: Warzone releases', 'Development 2018–Mar 2020. The case file marks development start years as approximate. Engine: IW engine (Modern Warfare 2019). Led by: Not disclosed. Co-developer: Raven Software (co-developer). Why this Flop Risk: Free-to-play battle royale was a new format for Infinity Ward and Raven Built on the 2019 Modern Warfare tech and team; launched shortly after MW2019 Surprise March 2020 launch left little pre-launch sentiment to judge Award: Nominated: Best Multiplayer, Best Ongoing Game (The Game Awards 2020). Sales: Free-to-play: 50M+ downloads in first month; 100M+ by Apr 2021 DLC: Seasonal live content; replaced by Warzone 2.0 (Nov 16, 2022); original servers shut Sep 21, 2023. Aftermath: Became the franchise''s ongoing live platform Critic score 80. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('5b380304-8b15-4cd8-a444-e032160da931', 'review', 'b52f2217-8ccd-43db-afca-77a2e907c254', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2020-03-10', 'day', 'Metacritic 80', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('f0e7e86c-8ecc-4c99-9af1-32965acb95cc', 'launch', '26efeb82-5332-448b-a03a-ec4e07075d9a', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2022-10-28', 'day', 'Call of Duty: Modern Warfare II (2022) releases', 'Development 2020–Oct 2022. The case file marks development start years as approximate. Engine: New shared Call of Duty engine. Led by: Unknown. Co-developer: Raven Software (Warzone 2.0). Why this Flop Risk: Campaign directors Taylor Kurosaki and Jacob Minkoff left Infinity Ward in May 2021 (PC Gamer) Shipped alongside Warzone 2.0 on a new engine shared by all CoD studios (GosuGamers) Infinity Ward publicly declined beta requests to restore minimap red dots; streamer TeeP said the studio ''doesn''t care'' (Gfinity) Sales: $800M in 3 days; $1B+ in 10 days, fastest in franchise history (Activision, Nov 2022) Steam, as printed: Mixed (5.9 per Gamepressure). DLC: Seasonal content; Warzone 2.0; content carried into MW3 (2023). Aftermath: Studio stayed lead; assisted Sledgehammer on MW3 (2023) and Treyarch on Black Ops 6 Critic score 75. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('116522fd-ce8a-44f7-babc-b4257eae4e42', 'review', '26efeb82-5332-448b-a03a-ec4e07075d9a', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2022-10-28', 'day', 'Metacritic 75', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('3af5ade1-8ccc-4996-a700-c5fa34bdf225', 'launch', '9f3f7c62-f713-4118-9332-29de83ab7f3b', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{726aba32-e9da-46c6-96d1-41b1d1f0404e,44a457c7-ff37-48ff-9496-71a50e832e2c,e018d3f2-ff2a-4ce8-9f84-c8d99abeb704}', '2026-10-23', 'day', 'Call of Duty: Modern Warfare 4 releases', 'Development 2023–Oct 23, 2026. The case file marks development start years as approximate. Engine: IW 9.0. Led by: Mark Grigsby & Jack O''Hara (co-studio heads); Jeff Negus (narrative director). Co-developer: 10 support studios incl. Treyarch, Sledgehammer, Raven; Beenox (PC); Digital Legends (Switch 2). Why this Flop Risk: Lead team stable under co-heads Grigsby and O''Hara; 10 extra studios and a first Switch 2 port add coordination load Microsoft pulled CoD from day-one Game Pass (announced April 2026) after Black Ops 7''s weak year and Activision''s Dec 2025 ''no back-to-back'' reset North Korean invasion campaign pitched as ''ripped from the headlines'' drew criticism (Wikipedia) Beta Steam peak 115,145 then fell 65%+ amid mixed reviews; but #1 Steam top seller and early critic reviews averaging 84 Sales: Not disclosed (launched Oct 23, 2026) Steam, as printed: Beta peak 115,145 (Aug 21, 2026); early-access reviews ~87% positive. DLC: Seasonal content planned; DMZ mode at launch. Aftermath: Early read: campaign reviews strongest since MW2019; multiplayer verdict pending OpenCritic 84. The case-file face-off labels this figure OpenCritic.', 'confirmed', NULL, NULL),
	('32af7757-cc0d-4b74-a5bd-6f2902029392', 'review', '9f3f7c62-f713-4118-9332-29de83ab7f3b', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '{}', '2026-10-23', 'day', 'Metacritic 84', 'The case-file face-off labels this figure OpenCritic.', 'confirmed', NULL, NULL),
	('e3d30d06-9675-46ed-99e7-e70c87166842', 'launch', '77deb70d-23ac-4cff-a0e0-793828dd829d', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{e3241532-2682-4b31-ae6b-d53058e3e1a2}', '2006-11-17', 'day', 'Resistance: Fall of Man releases', 'Development 2004–Nov 2006. The case file marks development start years as approximate. Engine: Insomniac proprietary engine. Led by: Ted Price (director). Why this Flop Risk: PS3 launch title: new hardware and a date fixed to the console launch (Wikipedia) New gritty sci-fi shooter IP from a studio known for Spyro and Ratchet & Clank platformers No prior Insomniac first-person shooter shipped; first shown at E3 2005 as ''I-8'' Award: IGN & GameSpot PS3 Game of the Year 2006. Sales: 2.1M+ worldwide by Sep 30, 2007 DLC: Two map packs (Jun & Nov 2007), made free Dec 2008. Aftermath: Became a PS3 tentpole; Resistance 2 followed in 2008 Critic score 86. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('eeb214f0-4fc6-439f-a85e-df3aaa398412', 'review', '77deb70d-23ac-4cff-a0e0-793828dd829d', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2006-11-17', 'day', 'Metacritic 86', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('43502d37-42df-4c1a-b313-4d1f3ff1183d', 'launch', 'fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{d63e1c54-d99e-467f-a44d-7472d061651d}', '2007-10-23', 'day', 'Ratchet & Clank Future: Tools of Destruction releases', 'Development 2006–Oct 2007. The case file marks development start years as approximate. Led by: Brian Allgeier (director). Why this Flop Risk: First Ratchet & Clank on new PS3 hardware, announced with a GDC 2006 tech demo Core series team and tone retained; studio''s home franchise No pre-launch turmoil reported Award: Spike VGA Best PS3 Game 2007. Sales: ~75K US in Oct 2007 launch month; lifetime not disclosed DLC: Quest for Booty (standalone downloadable follow-up). Aftermath: Future saga continued with Quest for Booty and A Crack in Time Critic score 89. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('7b7e4848-cb54-4348-b39e-0693b352886e', 'review', 'fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2007-10-23', 'day', 'Metacritic 89', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('e634fbb0-d815-4f90-af5f-76d4f50a3e02', 'launch', '96227f59-f8c1-46e4-8316-686dba48d84e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{e3241532-2682-4b31-ae6b-d53058e3e1a2}', '2008-11-04', 'day', 'Resistance 2 releases', 'Development 2007–Nov 2008. The case file marks development start years as approximate. Led by: Ted Price (director). Why this Flop Risk: Same director and team as the first game Core mechanics changed before launch: regenerating health, two-weapon limit, weapon wheel removed (Wikipedia) Public multiplayer beta ran Oct 24-29, 2008 Award: GameTrailers Best First-Person Shooter 2008. Sales: 3M+ worldwide by Jan 2012 DLC: Meltdown mode update; PlayStation Home content. Aftermath: Insomniac''s James Stevenson later called it ''a failure'' for hardcore fans; Resistance 3 reverted changes Critic score 87. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('d0a7d918-e074-4c6b-a472-9fb17dece216', 'review', '96227f59-f8c1-46e4-8316-686dba48d84e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2008-11-04', 'day', 'Metacritic 87', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('32690335-a222-4f6b-a9cf-197d6284118e', 'launch', '64dd4cc9-c986-457f-a456-6adf4fd46c98', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2009-10-27', 'day', 'Ratchet & Clank Future: A Crack in Time releases', 'Development 2008–Oct 2009. The case file marks development start years as approximate. Led by: Not verified. Why this Flop Risk: Third Future-saga entry from the series'' home team No reported restarts or delays Strong review scores from 1UP, IGN, Game Informer at launch Sales: ~1.9M lifetime (VGChartz estimate) DLC: None noted. Aftermath: Insomniac''s next move was multiplatform: Fuse with EA Partners Critic score 87. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('a71200c6-94d5-48b2-b597-32764a7314e8', 'review', '64dd4cc9-c986-457f-a456-6adf4fd46c98', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2009-10-27', 'day', 'Metacritic 87', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('95696839-8c32-44c7-a44e-6e2b8fef51ab', 'launch', '1791d13e-fc52-4de7-90dc-971684ccf13a', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{d1ca82b4-5b2f-49a0-8b08-c1d0c1042786}', '2011-09-06', 'day', 'Resistance 3 releases', 'Development 2009–Sep 2011. The case file marks development start years as approximate. Led by: Marcus Smith (director). Why this Flop Risk: Director handed from Ted Price to Marcus Smith Studio split across Resistance 3 and the EA multiplatform project (announced May 2010) Weapon wheel and health bar restored after Resistance 2''s mechanics drew fan complaints Series momentum softened after Resistance 2''s divided fan reaction Sales: 180K US in Sep 2011; called a commercial failure (Wikipedia) DLC: Survival and Brutality packs. Aftermath: Jan 2012: Ted Price said Insomniac would make no more Resistance games; servers shut 2014 Critic score 83. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('db5c08d9-7225-499c-82d3-93a54473a3a7', 'review', '1791d13e-fc52-4de7-90dc-971684ccf13a', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2011-09-06', 'day', 'Metacritic 83', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('d37aaa5d-2dee-4183-b16d-3907675fe1b8', 'launch', '80206d75-4905-4c38-a132-d29c3ab6128e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{d63e1c54-d99e-467f-a44d-7472d061651d}', '2013-05-28', 'day', 'Fuse releases', 'Development 2010–May 2013. The case file marks development start years as approximate. Engine: Insomniac in-house engine. Led by: Brian Allgeier (director). Why this Flop Risk: Revealed as Overstrike (E3 2011), reworked and rebranded as Fuse in Aug 2012 Allgeier told IGN focus tests saw the stylized look as ''a game for their younger brother'', prompting an older-appeal pivot Delayed from March 2013 per EA''s Q3 earnings Re-reveal criticized as generic; first multiplatform and first non-Sony publisher in years Sales: Not disclosed; debuted #37 in UK all-format chart DLC: Not documented. Aftermath: Critical and commercial failure for EA; Insomniac moved to Microsoft for Sunset Overdrive Critic score 63. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('34a7d074-dad0-4b7b-ac0e-ec49f7656341', 'review', '80206d75-4905-4c38-a132-d29c3ab6128e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2013-05-28', 'day', 'Metacritic 63', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL);
INSERT INTO public.events VALUES
	('c555fe0a-25f7-4f5a-ba84-d7a438ee781c', 'launch', '26c0cac3-2572-449a-8964-e8e7b50cba66', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{1354d57f-cd19-4a86-8c64-b4765770e1ba,d1ca82b4-5b2f-49a0-8b08-c1d0c1042786}', '2014-10-28', 'day', 'Sunset Overdrive releases', 'Development 2011–Oct 2014. The case file marks development start years as approximate. Engine: Insomniac in-house engine (reworked for Xbox One). Led by: Drew Murray & Marcus Smith (creative directors). Co-developer: In-house (PC port: Blind Squirrel Games, 2018). Why this Flop Risk: New IP with Insomniac''s irreverent tone; studio kept IP ownership New publisher and new hardware; engine reworked for Xbox One First open-world game for the studio Award: IGN Best Xbox One Game 2014. Sales: ~1.9M; leaked data: $49.7M net sales vs $42.6M budget DLC: Mystery of the Mooil Rig (Dec 2014); Dawn of the Rise of the Fallen Machine (Apr 2015). Aftermath: Leaked materials: a sequel started 2015 was cancelled in 2016 to prioritize Spider-Man Critic score 81. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('94c08bd3-0f60-43ee-820f-582cf65d86af', 'review', '26c0cac3-2572-449a-8964-e8e7b50cba66', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2014-10-28', 'day', 'Metacritic 81', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('2e14e06e-382b-4986-bcb5-54eb10c74105', 'launch', 'd14a4c67-556c-40b1-8fec-6758db327529', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{513b3c2e-cd95-4c8f-a876-ba79a3bc2415,371f8fff-d5dc-4716-a9d9-dfae7208b64b,d63e1c54-d99e-467f-a44d-7472d061651d}', '2016-04-12', 'day', 'Ratchet & Clank (2016) releases', 'Development 2014–Apr 2016. The case file marks development start years as approximate. Engine: Insomniac in-house engine. Led by: Shaun McCabe, Chad Dezern, Brian Allgeier (directors). Co-developer: Insomniac Burbank + North Carolina. Why this Flop Risk: Slipped from 2015 to April 2016 to align with the film and add polish Developed in parallel with the movie, sharing assets Reimagining of the studio''s own 2002 game by veteran directors Award: D.I.C.E. Family Game of the Year. Sales: ~7M (Dec 2023 leaked data); series'' fastest seller at launch DLC: None. Aftermath: Insomniac''s community director called it the studio''s most successful game (2018); Spider-Man followed Critic score 85. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('3e5e3d1e-c647-4c33-8324-f9496401ce14', 'review', 'd14a4c67-556c-40b1-8fec-6758db327529', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2016-04-12', 'day', 'Metacritic 85', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('ade5c440-c47e-4f9c-bc0c-3284bc71f50b', 'launch', 'd6e23995-054e-44e1-af5f-3609d9c54352', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{16391484-d1b9-4675-a4c1-d956ef141d3a}', '2018-09-07', 'day', 'Marvel''s Spider-Man releases', 'Development 2014–Sep 2018. The case file marks development start years as approximate. Engine: Insomniac in-house engine. Led by: Bryan Intihar (creative director). Co-developer: In-house (PC: Nixxes Software). Why this Flop Risk: ~4-year development by a stable team First licensed superhero game; open-world experience from Sunset Overdrive Pre-launch ''puddle-gate'' downgrade claims; Insomniac denied a downgrade with humor Award: Game of the Year (Shacknews, The Verge). Sales: 20M+ (PlayStation marketing email, ~2020); 13.2M by Jul 2019 DLC: The City That Never Sleeps (3 episodes, Oct-Dec 2018). Aftermath: Sony announced acquiring Insomniac in Aug 2019 Metacritic 87. The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('ab4bf5eb-8281-4213-9330-38a9400ac4d9', 'review', 'd6e23995-054e-44e1-af5f-3609d9c54352', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2018-09-07', 'day', 'Metacritic 87', 'The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('49bcfc1e-8b0c-46ec-8625-014395e6e853', 'launch', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{7c09a370-2350-4231-8829-c2043df231db}', '2020-11-12', 'day', 'Marvel''s Spider-Man: Miles Morales releases', 'Development 2018–Nov 2020. The case file marks development start years as approximate. Led by: Brian Horton (director). Co-developer: In-house (PC: Nixxes Software). Why this Flop Risk: PS5 launch title built during the pandemic Smaller scope; Sony''s Simon Rutter called it ''an expansion'', Insomniac called it standalone Same universe, engine lineage and team as 2018''s hit Award: BAFTA Music; D.I.C.E. Outstanding Achievement in Character. Sales: 6.5M+ by Jul 2021; ~14.4M by Jun 2023 (leaked data) DLC: None (Ultimate Edition bundled Spider-Man Remastered). Aftermath: Spider-Man 2 and Wolverine announced Sep 2021 Critic score 85. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('4cb2911f-2e2c-4c76-8357-79d01a671a29', 'launch', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{88570372-a027-487e-92f1-21cd69c97a04,c0e5ce64-52f5-402a-92d3-e04cdecda9da}', '2021-06-11', 'day', 'Ratchet & Clank: Rift Apart releases', 'Development 2019–Jun 2021. The case file marks development start years as approximate. Led by: Marcus Smith (creative director), Mike Daly (game director). Co-developer: In-house (PC: Nixxes Software). Why this Flop Risk: New-hardware showcase built through the pandemic Staff publicly said they shipped it on 40-hour weeks without crunch Well-received gameplay demos at Gamescom 2020 and State of Play 2021 Sales: 1.1M+ by Jul 2021; 3.97M+ by Jun 2023 DLC: None; PC port Jul 2023. Aftermath: Studio focus shifted to Spider-Man 2 and Wolverine Critic score 88. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('14ab5235-b061-49f6-8c2a-ad886a8748d4', 'review', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2021-06-11', 'day', 'Metacritic 88', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('2d585478-4ee3-4429-8e32-fee974b444f5', 'launch', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{3bbf1fef-6e7a-4b00-b231-4c2bb142d690,3f6006a4-4afc-46f1-866e-93f1776d12af}', '2023-10-20', 'day', 'Marvel''s Spider-Man 2 releases', 'Development 2019–Oct 2023. The case file marks development start years as approximate. Led by: Bryan Intihar (creative director), Ryan Smith (game director). Co-developer: In-house (PC: Nixxes Software). Why this Flop Risk: Returning creative and game directors from the 2018 game Direct sequel in the studio''s proven formula Budget ($315M per leaked data) only became public after launch Award: D.I.C.E. Action Game of the Year (6 wins). Sales: 2.5M in 24h; 11M+ by Apr 2024; 18M+ by Aug 2026 DLC: No story DLC; New Game+ added Mar 2024; PC port Jan 2025 (MC 76). Aftermath: Dec 2023 ransomware leak; Feb 2024 Sony layoffs hit Insomniac despite the sales Critic score 90. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8bf6d382-a2cc-425d-81ba-8b4b30c8b600', 'review', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2023-10-20', 'day', 'Metacritic 90', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8ccc503a-4600-46a8-84e3-171dd1cb56dd', 'launch', '08856597-8458-441c-b363-f966e2eec895', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{88570372-a027-487e-92f1-21cd69c97a04,c0e5ce64-52f5-402a-92d3-e04cdecda9da}', '2026-09-15', 'day', 'Marvel''s Wolverine releases', 'Development 2021–Sep 15, 2026. The case file marks development start years as approximate. Led by: Marcus Smith (creative director), Mike Daly (game director). Why this Flop Risk: Original creative director Brian Horton left in 2024 and game director Cameron Christian was replaced; studio founder Ted Price retired in 2025 Dec 2023 ransomware leak exposed an early build; Feb 2024 Sony layoffs hit Insomniac mid-production; leaked data put the budget at $305M Pre-launch previews drew complaints about linear, scripted sequences and character designs; studio leads called the online reaction an ''unrelenting barrage'' and said fans ''will always find stuff to complain about'' Linear, mission-based melee action differs from the studio''s open-world Spider-Man games Award: Nominee: Most Anticipated Game, The Game Awards 2025. Sales: ~1.9M in first 3 days (Alinea est.); ~2.16M in Sep 2026 (Ampere est.); Sony has not disclosed DLC: None announced. Aftermath: Early read: MC ~76-77, Insomniac''s lowest-rated original game since 2016; estimated #2 PS5 seller of September behind EA Sports FC 27 Critic score 77. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('6bbb9e40-4a54-467e-85a4-93250733a0b5', 'review', '08856597-8458-441c-b363-f966e2eec895', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '{}', '2026-09-15', 'day', 'Metacritic 77', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('4b09f95d-f780-4ddf-8f54-b857f21a6b38', 'launch', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{52eab4a4-a838-483b-b71d-f7dcdaa17a9e,d2c5f85c-e62f-45d6-ae3c-43df31306ef9}', '2012-10-23', 'day', 'Forza Horizon releases', 'Development 2010–Oct 2012. The case file marks development start years as approximate. Engine: Forza engine (Turn 10 tech). Led by: Gavin Raeburn (director); Ralph Fulton (creative/design director). Co-developer: Turn 10 Studios (additional work, physics/handling tech). Why this Flop Risk: This was a debut game from a studio founded in 2010, but GameSpot reported its staff came from Codemasters, Bizarre Creations, Black Rock and Rockstar North. The team knew the genre but had not shipped together. The game moved Forza from a track simulation to an open-world festival racer, which was a real tonal shift for the franchise''s fans. Turn 10 sought out Playground for extra capacity and supplied its engine and handling tech. No turmoil or mandate changes were reported. Award: D.I.C.E. Racing Game of the Year nominee. Sales: Not disclosed DLC: Not covered in opened sources. Aftermath: It established Playground as Microsoft''s second Forza studio, and Forza Horizon 2 followed in 2014. Critic score 85. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('947cde59-b664-44cf-9b5c-65ce6b500b58', 'review', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2012-10-23', 'day', 'Metacritic 85', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('47f329fd-bcbb-4b32-b060-5a05a73e3fc1', 'launch', 'e2572bc1-052c-4121-b2ba-70c23bd576f5', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{d2c5f85c-e62f-45d6-ae3c-43df31306ef9}', '2014-09-30', 'day', 'Forza Horizon 2 releases', 'Development 2012–Sep 2014. The case file marks development start years as approximate. Engine: ForzaTech (Turn 10). Led by: Ralph Fulton (creative director). Co-developer: Sumo Digital (led Xbox 360 version), Turn 10 Studios. Why this Flop Risk: The original leadership stayed in place, with Fulton moving up to creative director. It was a cross-generation launch, with the Xbox 360 version split off to Sumo Digital on the older engine. That added some production complexity. It kept the first game''s festival formula, moving the setting to southern Europe. Award: D.I.C.E. Racing Game of the Year nominee. Sales: Not disclosed DLC: Storm Island expansion (Dec 2014); Fast & Furious standalone. Aftermath: Playground started work on Forza Horizon 3 and opened a mobile team (2014). Critic score 86. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('881cdcef-16e2-4502-91e5-db870eeec0ab', 'review', 'e2572bc1-052c-4121-b2ba-70c23bd576f5', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2014-09-30', 'day', 'Metacritic 86', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8f03bd15-04f2-4b6c-b41b-ddc2fc11c26f', 'launch', 'd0263f68-88b5-4485-9deb-03eaa585191a', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{7f9fe320-40c6-48b0-8d73-a8fcec64093f,ee14754a-e4d9-4719-bf3d-db2471bb3db1}', '2005-09-26', 'day', 'Sly 3: Honor Among Thieves releases', 'Development 2004–Sep 2005. The case file marks development start years as approximate. Led by: Nate Fox (designer/writer); Brian Fleming (producer). Why this Flop Risk: Wikipedia says the game ''was rushed into development'' after Sly 2''s success, about a one-year turnaround. Leads were unchanged: Fleming, Fox and Zimmerman (programming) all credited (Wikipedia). Third entry in the same genre from the same team; adding 3D-glasses sections was a gimmick, not a drift. Award: AIAS nominee, Children''s Game of the Year. Sales: Not disclosed DLC: None; digital PS4/PS5 re-release Dec 2024. Aftermath: The studio left the series (''broadening ourselves'') for a new IP; Sanzaru made the 2013 sequel. Critic score 83. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('1c59213c-c71b-49a7-9642-c4f28d6bc806', 'launch', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{d2c5f85c-e62f-45d6-ae3c-43df31306ef9}', '2016-09-27', 'day', 'Forza Horizon 3 releases', 'Development 2014–Sep 2016. The case file marks development start years as approximate. Engine: ForzaTech (Turn 10). Led by: Ralph Fulton (director). Co-developer: Turn 10 Studios (additional development). Why this Flop Risk: The same core leads returned (Fulton, Askew, Roberts, Penrose), and concept work began right after FH2 shipped in 2014. It was the series'' first PC release, through Microsoft''s Windows Store and Play Anywhere. This was a platform push, but not a design mandate. The game moved to Australia with the established formula and a team that had shipped two Horizon games. Award: The Game Awards 2016 Best Sports/Racing; D.I.C.E. Racing Game of the Year. Sales: 2.5M+ copies by Feb 2017; 10M+ players by Sep 2018 DLC: Blizzard Mountain (Dec 2016), Hot Wheels (May 2017). Aftermath: Playground announced a second studio for an open-world RPG (2017), and Microsoft acquired it in 2018. Critic score 91. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('ad8ef1f0-f596-4fc1-9b7d-9188c4df26af', 'review', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2016-09-27', 'day', 'Metacritic 91', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('6111d121-6a39-49dc-ba79-cdfae08d2f90', 'launch', 'b75faae0-9d9c-48f7-b198-93d298297b13', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{d2c5f85c-e62f-45d6-ae3c-43df31306ef9}', '2018-10-02', 'day', 'Forza Horizon 4 releases', 'Development 2016–Oct 2018. The case file marks development start years as approximate. Engine: ForzaTech (Turn 10). Led by: Ralph Fulton (director). Why this Flop Risk: Fulton directed again, with a returning core of producers, programmers and artists. The Microsoft acquisition closed in mid-2018, a few months before launch. No mandate changes were reported, and Raeburn said the RPG plans drove the deal. It moved to Britain and added dynamic seasons, an evolution of the formula rather than a departure. Award: The Game Awards 2018 Best Sports/Racing; D.I.C.E. Racing Game of the Year. Sales: 24M+ players by Nov 2020 (Microsoft); delisted Dec 2024 Steam, as printed: ~75K peak (per SteamDB, cited by ProPakistani). DLC: Fortune Island (Dec 2018), LEGO Speed Champions (Jun 2019). Aftermath: Forza Horizon 5 followed in 2021, while Fulton shifted to directing Fable. Critic score 92. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('4fd6960b-49f3-4841-9dd7-dce765ca9902', 'review', 'b75faae0-9d9c-48f7-b198-93d298297b13', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2018-10-02', 'day', 'Metacritic 92', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('57526044-ba69-47a2-8b34-263c403b38ff', 'launch', '78395fec-848b-44e1-a143-a3987a5ac775', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{04a594b7-9f61-4212-8b85-602a74438dd9}', '2021-11-09', 'day', 'Forza Horizon 5 releases', 'Development 2018–Nov 2021. The case file marks development start years as approximate. Engine: ForzaTech (Turn 10). Led by: Mike Brown (director). Co-developer: Sumo Digital (additional work); Panic Button (PS5 port, 2025). Why this Flop Risk: This was the first Horizon not directed by Ralph Fulton, who moved to the Fable team. Mike Brown, previously a designer on FH4, took over. It was built alongside the Fable team''s expansion, but no turmoil was reported, and it launched as a cross-generation title on Game Pass. It kept the formula and moved the series to Mexico. Award: The Game Awards 2021 Best Sports/Racing (3 wins); D.I.C.E. Racing Game of the Year. Sales: 10M players week one; 20M+ in ~7 months; PS5 version ~5.8M units by Apr 2026 Steam, as printed: ~80K peak (per SteamDB, cited by ProPakistani). DLC: Hot Wheels (Jul 2022), Rally Adventure (Mar 2023). Aftermath: Co-founder Gavin Raeburn left in Jan 2022, and Trevor Williams became studio head. The April 2025 PS5 port became a showcase for Xbox''s multiplatform strategy. Metacritic 92. The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('81f5e2ad-3b90-4b80-b4ec-9160af990ec2', 'review', '78395fec-848b-44e1-a143-a3987a5ac775', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2021-11-09', 'day', 'Metacritic 92', 'The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('c63378e0-62b3-444b-91bd-7bf877905455', 'launch', '57707db5-197f-46a7-80d4-b5b2375158a9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{9bb8274e-cd68-43ab-99f5-1b3052046eee,ef674693-8486-43d4-bdc8-41a5e48d63c9}', '2026-05-19', 'day', 'Forza Horizon 6 releases', 'Development 2021–May 2026. The case file marks development start years as approximate. Engine: ForzaTech (Turn 10). Led by: Not publicly named (Torben Ellert, design director; Don Arceta, art director). Co-developer: Turn 10 Studios (assisted after ending Forza Motorsport support, Dec 2025). Why this Flop Risk: Co-founder Raeburn had left in 2022 and Fulton was directing Fable, but long-time Horizon staff (Arceta, Roberts, Ellert) stayed on. It was the longest gap between Horizon games at about 4.5 years. Partner studio Turn 10 lost nearly half its staff in July 2025, and about 155GB of preload files leaked unencrypted on May 10, 2026, nine days before launch. Xbox announced the PS5 version for later in 2026, but it is still undated, and Tom Warren said in August 2026 he did not expect it that year. Pre-launch sentiment was strong: Japan was described as long top of fans'' wish lists, and the game logged 500K+ Steam pre-orders a month out. Sales: 6M+ players by May 21, 2026 (incl. early access/Game Pass); #2 US and #1 Canada in May 2026 (Circana) Steam, as printed: ~301K all-time peak (SteamCharts); ~15K monthly avg by Sep 2026. DLC: None announced as of Oct 2026; PS5 version undated. Aftermath: Early read: Metacritic 90-91 and the series'' biggest PC launch. Steam players fell from a ~199K monthly average in May to ~15K by September, and Playground promised fixes for Drivatar difficulty complaints. Xbox merged Turn 10 into Playground in Sep 2026. Critic score 91. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8a40d9ef-0a4f-4995-b740-bf6481f70c9f', 'review', '57707db5-197f-46a7-80d4-b5b2375158a9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{}', '2026-05-19', 'day', 'Metacritic 91', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('08aaf720-7515-46b1-a622-5af24d69b5a1', 'launch', '2c2f6d59-b112-4cc0-a56b-9674f26a4ffa', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '{d2c5f85c-e62f-45d6-ae3c-43df31306ef9,d982f4e4-0955-4d2d-96ec-8b19deb37250}', '2027-02-23', 'day', 'Fable releases', 'Development 2017–Feb 23, 2027. The case file marks development start years as approximate. Engine: ForzaTech (Turn 10). Led by: Ralph Fulton (game director); Craig Owens (narrative director). Co-developer: Eidos-Montréal, Third Kind Games, Blizzard (art/cinematics), as reported. Why this Flop Risk: Development has run about 10 years since the team formed in 2017. GamingBolt summarised reports that it was scaled down in 2022 amid ForzaTech struggles, Wikipedia cites a reported internal identity crisis, and an unconfirmed July 2026 rumour says it went ''uncomfortably'' over budget. The release slipped from 2025 to 2026 (Feb 2025), then from autumn 2026 to Feb 23, 2027 (May 2026, partly to avoid GTA VI). Windows Central''s Jez Corden reported a Microsoft push for in-house engines. Narrative lead Anna Megill left in 2023 and other developers departed, but director Ralph Fulton has stayed on. It is the racing studio''s first RPG, needing outside co-developers. The June 2026 30-minute demo drew strong praise, with concerns about stiff lip-sync and combat. Sales: — DLC: None announced. Aftermath: Due Feb 23, 2027 (Premium early access Feb 18) on Xbox, PC and PS5, day one on Game Pass. The case file marks this Upcoming. It has not released, so the outcome stays open.', 'confirmed', NULL, NULL),
	('dd93e1cf-e3ca-4245-8d30-68e5a7586021', 'launch', '714133c0-6bec-4283-89c6-7400984cfd04', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{7c25b625-e2a0-4531-b40e-7e9af52f9f17,509c1d20-ff99-4481-93b0-c076192d6d4e,ccdaa07a-2925-4de3-b958-d12f3f785e1a}', '2008-04-29', 'day', 'Grand Theft Auto IV releases', 'Development 2004–Apr 2008. The case file marks development start years as approximate. Engine: RAGE (with Euphoria). Led by: Leslie Benzies (producer); Dan Houser (writer); Aaron Garbut (art director). Co-developer: Rockstar North lead (~220 core) with Rockstar studios worldwide (1,000+ total). Why this Flop Risk: Core GTA leads were all in place: Benzies producing, Houser writing, Garbut on art. Delayed in August 2007 from Oct 16, 2007 to April 2008, citing PS3 technical difficulties. Some key developers reportedly worked 12-hour days. New RAGE/Euphoria engine and a grittier, more realistic Liberty City were a deliberate shift from San Andreas. Debut trailer crashed Rockstar''s site; budget estimated at over $100M. Award: Spike Video Game Awards 2008 Game of the Year. Sales: ~6M in first week; 25M by July 2013 DLC: The Lost and Damned (Feb 2009), The Ballad of Gay Tony (Oct 2009); bundled as Episodes from Liberty City. Aftermath: Rockstar North began GTA V development in 2008. Critic score 98. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('f0fa8dd3-633e-4cc8-aee4-5e11d9d7a0b1', 'review', '714133c0-6bec-4283-89c6-7400984cfd04', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2008-04-29', 'day', 'Metacritic 98', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('f27176ac-1053-4360-b5d5-9e72497a4960', 'launch', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{509c1d20-ff99-4481-93b0-c076192d6d4e,27bac530-f56c-4c5b-8e4e-c0fb3967ebb0,55d39830-4edb-44e6-9dbd-fb5699d36a98}', '2010-05-18', 'day', 'Red Dead Redemption releases', 'Development 2005–May 2010. The case file marks development start years as approximate. Engine: RAGE (with Euphoria). Led by: Rockstar San Diego; Dan Houser, Michael Unsworth & Christian Cantamessa (writers). Co-developer: Rockstar Leeds, Rockstar New England, Rockstar North, Rockstar Toronto. Why this Flop Risk: Missed its original late-2009 and April 2010 targets before landing on May 18, 2010. Public accusations about Rockstar San Diego conditions included 12-hour days, six-day weeks and below-average raises. San Diego''s first open world on this scale (1,000+ person team) as a big leap from Red Dead Revolver. Analysts estimated the budget at $80-100M. Houser and Benzies were still involved as writer and designer. Award: Game Developers Choice Awards 2011 Game of the Year. Sales: 5M+ in first three weeks; 25M by Dec 2024 DLC: Undead Nightmare (Oct 2010) plus five multiplayer packs; Game of the Year Edition (Oct 2011). Aftermath: Work on a sequel began shortly after launch; it became Red Dead Redemption 2. Critic score 95. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('75784438-98ba-4547-8b6b-2380e3c3fb41', 'review', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2010-05-18', 'day', 'Metacritic 95', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('fa60422b-68de-44d0-8369-266edf092d26', 'launch', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{c548161c-9cfd-4f6c-84c7-87fcd2dc55d2,509c1d20-ff99-4481-93b0-c076192d6d4e}', '2012-05-15', 'day', 'Max Payne 3 releases', 'Development 2008–May 2012. The case file marks development start years as approximate. Engine: RAGE (with Euphoria). Led by: Steve Martin (producer); Dan Houser (writer). Co-developer: Rockstar Vancouver, London, Toronto and New England, with San Diego, Leeds and North; Remedy consulted. Why this Flop Risk: The franchise''s creators at Remedy (Sam Lake) were not leading development and consulted only late in development. Slipped repeatedly: late 2009, then 2010, 2011, March 2012, and finally May 2012. Built by a patchwork of at least seven Rockstar studios. It moved Max to São Paulo with a stylistic shift. Dev start year is approximate; it was first targeted for late 2009. Award: Inside Gaming Awards 2012 Best Animation. Sales: ~3M first week; 4M shipped by May 2013 (Take-Two called sales weaker than expected in July 2012) DLC: Five multiplayer packs (May 2012-Jan 2013) via Rockstar Pass. Aftermath: Rockstar Vancouver was folded into Rockstar Toronto in July 2012, two months after launch. Critic score 87. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('32c242b3-16dd-4293-8173-36787d68e44c', 'review', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2012-05-15', 'day', 'Metacritic 87', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('f989be02-856b-4cbe-833f-d4ce557b3be7', 'launch', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{7c25b625-e2a0-4531-b40e-7e9af52f9f17,509c1d20-ff99-4481-93b0-c076192d6d4e,ccdaa07a-2925-4de3-b958-d12f3f785e1a,974049a2-acd8-4499-b7c4-1ef874edcd25}', '2013-09-17', 'day', 'Grand Theft Auto V releases', 'Development 2008–Sep 2013. The case file marks development start years as approximate. Engine: RAGE. Led by: Leslie Benzies (producer); Dan Houser (writer); Aaron Garbut (art director); Imran Sarwar (designer). Co-developer: Rockstar North lead with Rockstar studios worldwide (1,000+ staff). Why this Flop Risk: The GTA IV leadership team was intact: Benzies, Houser, Garbut. There was one delay, from Q2 2013 to Sept 17 for polish. The estimated $265M development and marketing budget was the largest ever at the time. A return to Los Santos with three protagonists stayed within series expectations. Won Spike''s 2012 Most Anticipated Game award before release. Award: Spike VGX 2013 Game of the Year. Sales: $1B in 3 days; 230M+ units sold-in by Aug 2026 (Take-Two) DLC: Single-player DLC (including a reported Liberty City expansion) cancelled to focus on GTA Online and RDR2. Aftermath: Benzies went on sabbatical in Sept 2014 and left in 2016. The game was re-released on three console generations. Metacritic 97. The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('c572bf11-f552-4a83-b182-ece7c3440755', 'review', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2013-09-17', 'day', 'Metacritic 97', 'The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('3827848b-5e48-42cb-a40f-f3a1632e1752', 'launch', '43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{7c25b625-e2a0-4531-b40e-7e9af52f9f17}', '2013-10-01', 'day', 'Grand Theft Auto Online releases', 'Development 2008–Oct 2013. The case file marks development start years as approximate. Engine: RAGE. Led by: Leslie Benzies (producer, per his credits on GTA V/Online). Co-developer: Rockstar North with the Rockstar studio network. Why this Flop Risk: Launched two weeks after GTA V as a separate persistent online world funded by microtransactions. Rockstar''s multiplayer experience was GTA IV and RDR match-based modes, not a persistent live service. Launch had connection failures and lost progress. Rockstar patched it on Oct 5 and 10 and paid players GTA$500K. Dev start year is shared with GTA V''s 2008 start (approximate). Award: BAFTA Games Award: Best Multiplayer. Sales: Bundled with GTA V; Take-Two called its microtransactions the largest driver of digital revenue DLC: Free updates for 12+ years, from Heists (2015) and Cayo Perico (2020) to Kortz Center Heist (Jul 2026); GTA+ subscription since 2022. Aftermath: It became Rockstar''s long-running revenue engine and is still being updated alongside GTA VI. Critic score 83. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('ac195e0d-ec6d-4ecc-896a-bf7290b52063', 'review', '43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2013-10-01', 'day', 'Metacritic 83', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('47233802-3f24-4ce6-81a5-252b833c9501', 'launch', 'f16304da-9329-4d45-914f-e66740c28b5d', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{509c1d20-ff99-4481-93b0-c076192d6d4e,a4fc4d46-29e8-4656-8d3e-5ca69fbad176,ccdaa07a-2925-4de3-b958-d12f3f785e1a}', '2018-10-26', 'day', 'Red Dead Redemption 2 releases', 'Development 2010–Oct 2018. The case file marks development start years as approximate. Engine: RAGE. Led by: Dan Houser (VP Creative, writer); Rob Nelson (producer); Aaron Garbut (art). Co-developer: All Rockstar studios merged into one ~1,600-person team (~2,000 overall). Why this Flop Risk: Leslie Benzies, a designer on the first game and Rockstar North''s former president, left in 2016. Houser stayed and wrote the game. Delayed twice, from H2 2017 to spring 2018 and then to Oct 26, 2018. Development ran 8+ years. Days before launch, Houser told Vulture the team had worked ''100-hour weeks'' (later clarified as senior writers for three weeks). Kotaku interviewed 77 current and former staff, who described mandatory overtime and a ''culture of fear''. Analysts predicted 15M-25M first-quarter copies. Award: The Game Awards 2018: Best Narrative (4 wins). Sales: $725M opening weekend; 87M+ units sold-in by Aug 2026 (Take-Two) DLC: No story DLC; Red Dead Online was the continuing content stream. Aftermath: Dan Houser went on extended leave in spring 2019 and left Rockstar in March 2020. Critic score 97. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('fcd9d220-0a18-430c-be92-7ae9bf3ba889', 'review', 'f16304da-9329-4d45-914f-e66740c28b5d', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2018-10-26', 'day', 'Metacritic 97', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('53916ddc-fa95-491e-b272-2e883cda644f', 'launch', 'c9fbfbb8-4fdf-498e-a615-f3d8771e8b14', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2018-11-27', 'day', 'Red Dead Online releases', 'Development 2010–Nov 2018 (beta). The case file marks development start years as approximate. Engine: RAGE. Led by: Not publicly named. Co-developer: Rockstar studio network (shared RDR2 team). Why this Flop Risk: Launched as a public beta a month after RDR2. The full release followed on May 14, 2019, and a standalone version in Dec 2020. Built by the same team coming off the 2018 crunch reporting. Rockstar now had five years of GTA Online live-service experience to draw on. Dev start year is shared with RDR2 (approximate). Sales: Bundled with RDR2; leaked data shows ~969K average weekly players (Jun 2024-Mar 2026) DLC: Frontier Pursuits, Moonshiners and other role updates; major updates ended July 2022; small additions (Strange Tales of the West, 2025). Aftermath: Beta drew criticism for its stingy economy and griefing; after #SaveRedDeadOnline, Rockstar ended major updates in July 2022 to focus on GTA VI.', 'confirmed', NULL, NULL),
	('46d78b8b-4602-4a1f-b21b-ea8e797539df', 'launch', '182bd57d-beaa-4c9f-bb79-13b3ca888643', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2021-11-11', 'day', 'Grand Theft Auto: The Trilogy – The Definitive Edition releases', 'Development 2019–Nov 2021. The case file marks development start years as approximate. Engine: Unreal Engine 4. Led by: Grove Street Games (external developer). Co-developer: Grove Street Games (lead); Video Games Deluxe (mobile ports and post-release work). Why this Flop Risk: Outsourced to Grove Street Games, mainly known for mobile ports, rather than the original Rockstar North team. Dan Houser and Leslie Benzies had both left. Moved from RenderWare to Unreal Engine 4 in about two years. More than 100,000 textures were upscaled with AI. Kotaku leaked the project in Aug 2021. The original versions were delisted on Oct 13, 2021, drawing preservation criticism weeks before launch. Metacritic shown is PS5 (54). Other versions: Xbox Series 56, PC 49, Switch 46. Sales: Not disclosed (Rockstar said sales beat expectations; journalists estimated up to ~10M by Dec 2021); Netflix mobile version 57.4M downloads by Nov 2025 DLC: None; patches fixing 100+ bugs (Feb 2022). Aftermath: Rockstar apologized for the launch quality and restored the originals as a bundle. In 2025 it bought Video Games Deluxe as Rockstar Australia. Critic score 54. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8c72f991-720a-46db-8097-2608990f05d5', 'review', '182bd57d-beaa-4c9f-bb79-13b3ca888643', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{}', '2021-11-11', 'day', 'Metacritic 54', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('f07bcc01-81c4-4206-b569-31ff23774b82', 'launch', 'f4c2e781-cd59-479e-85ef-3bbe4dcbfd0d', '74796b39-652b-4365-9f0f-e4cc3052e37b', '{a4fc4d46-29e8-4656-8d3e-5ca69fbad176,0c15e46d-7f4e-449c-bc39-942363933d24,ccdaa07a-2925-4de3-b958-d12f3f785e1a}', '2026-11-19', 'day', 'Grand Theft Auto VI releases', 'Development 2018–Nov 19, 2026. The case file marks development start years as approximate. Engine: RAGE. Led by: Rob Nelson (producer, Rockstar North co-studio head); Rupert Humphries (SVP narrative, writer); Aaron Garbut (art). Co-developer: Rockstar North lead with the Rockstar studio network (12 offices). Why this Flop Risk: First main GTA since 1997 not written by Dan Houser, who left in 2020. Benzies left in 2016. Nelson, Garbut and Humphries remain. Delayed twice: from 2025 to May 26, 2026 (announced May 2025), then to Nov 19, 2026 (announced Nov 6, 2025). Preliminary work began in 2014, early development in late 2018, and full production in 2020. In Sept 2022, 90 videos were leaked via a Slack hack, which Rockstar said cost $5M. A 2026 map leak followed. In Oct 2025, 34 staff were fired (31 at North), and the tribunal is ongoing. Game Developer reported in July 2026 that overtime was built into contracts. Trailer 2 drew 475M views in 24 hours. Take-Two said pre-orders ''vastly'' beat forecasts. The Aug 2026 gameplay reveal got mixed reactions, and the game is $79.99 and 30fps on consoles. Award: The Game Awards Most Anticipated Game (2024, 2025). Sales: — DLC: No microtransactions at launch per Rockstar; online mode reportedly 2027 (unconfirmed). Aftermath: Pending launch; the IWGB tribunal over the 2025 firings was still under way in Oct 2026. The case file marks this Upcoming. It has not released, so the outcome stays open.', 'confirmed', NULL, NULL),
	('858c306e-8054-4212-95d3-81ed9ae77dc0', 'launch', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{7f9fe320-40c6-48b0-8d73-a8fcec64093f,ee14754a-e4d9-4719-bf3d-db2471bb3db1}', '2004-09-14', 'day', 'Sly 2: Band of Thieves releases', 'Development 2002–Sep 2004. The case file marks development start years as approximate. Engine: Unknown (in-house; rewritten for this game). Led by: Nate Fox (lead designer/writer); Brian Fleming (producer). Why this Flop Risk: Same core team as Sly Cooper, with Fleming producing and Fox leading design (Wikipedia). No delays documented, but the engine was rewritten (Wikipedia). Moderate drift: hub worlds, health bars and playable Bentley and Murray changed the first game''s structure (Wikipedia). Award: AIAS Console Children''s Game of the Year. Sales: Not disclosed (the Sly series sold close to 1M for the first game, per Game Informer) DLC: None. Aftermath: Sly 3 was rushed into development right after it (Wikipedia). Critic score 88. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('be553c28-0a10-4619-a97b-f0ed8db8e01f', 'review', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2004-09-14', 'day', 'Metacritic 88', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('848b503a-107a-485c-8087-3254ba1ea021', 'review', 'd0263f68-88b5-4485-9deb-03eaa585191a', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2005-09-26', 'day', 'Metacritic 83', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('6e4da677-7b5a-42bb-907a-bfea60b20bd6', 'launch', 'b1083685-8fe7-410f-8c43-989bb1522db8', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{7f9fe320-40c6-48b0-8d73-a8fcec64093f}', '2009-05-26', 'day', 'inFamous releases', 'Development 2006–May 2009. The case file marks development start years as approximate. Engine: Unknown (custom deferred-shading renderer). Led by: Nate Fox (director). Why this Flop Risk: Team fit was the big risk: after six years of stealth platformers, a team of about 60 made its first open-world superhero game over roughly three years (Wikipedia). A new IP with a much darker tone than Sly, judged against the studio''s family-friendly audience. Pre-launch comparisons with Radical''s near-identical Prototype, which shipped weeks later (Wikipedia). Award: GameSpot Best Original IP 2009. Sales: Nearly 2M by June 2010 (Game Informer via Wikipedia); 175.9K US in its first week (NPD) DLC: None. Aftermath: Sequel greenlit immediately, and Sony acquired the studio in 2011. Critic score 85. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('5bb22833-771a-4a43-830a-9d056177bdb0', 'review', 'b1083685-8fe7-410f-8c43-989bb1522db8', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2009-05-26', 'day', 'Metacritic 85', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('2262fbfd-f818-4374-9d2f-f7b2e4375f70', 'launch', '56cd1b70-8056-4728-8d96-1d9b57fa9ca3', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{7f9fe320-40c6-48b0-8d73-a8fcec64093f}', '2011-06-07', 'day', 'inFamous 2 releases', 'Development 2009–Jun 2011. The case file marks development start years as approximate. Led by: Nate Fox (director). Why this Flop Risk: The studio walked back Cole''s redesign after fan backlash and recast his voice actor, Jason Cottle, with Eric Ladin (Wikipedia). On audience stance, Sucker Punch said it was ''taken aback by the uproar of fan support for the original Cole'' and blended the two designs (Wikipedia). Same director and genre as the first game; a user-generated mission system was added and tested in an April 2011 beta (Wikipedia). Award: Spike VGA nominee, Best PS3 Game. Sales: 369.2K in North America in June 2011 (NPD); Sony said Sly and inFamous together had passed 7M by Aug 2011 DLC: Festival of Blood, a standalone paid expansion (Oct 2011). Aftermath: Sony acquired Sucker Punch two months later (Aug 2011). Critic score 83. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('1c6743de-caa9-417a-a36f-c56b89539c88', 'review', '56cd1b70-8056-4728-8d96-1d9b57fa9ca3', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2011-06-07', 'day', 'Metacritic 83', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('67d399e9-fb6f-4954-8631-fb89ecc978e1', 'launch', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{7f9fe320-40c6-48b0-8d73-a8fcec64093f,1cf0aec4-379d-4f3d-86f0-09be1ddb9abd}', '2014-03-21', 'day', 'inFamous Second Son releases', 'Development 2011–Mar 2014. The case file marks development start years as approximate. Led by: Nate Fox (director); Jaime Griesemer (lead designer). Why this Flop Risk: Lead designer Jaime Griesemer left Sucker Punch in March 2014, the month of launch (Wikipedia; Engadget). Built for PS4 while the hardware was still being designed; the team grew to 110+ (Wikipedia). A new protagonist, Delsin Rowe, replaced Cole, in a Seattle setting (Wikipedia). Award: D.I.C.E. nominee, Adventure Game of the Year. Sales: 1M+ in 9 days; ~6M by June 2019 (estimate, via Wikipedia) DLC: Paper Trail (free); First Light standalone (Aug 2014). Aftermath: Sony confirmed layoffs at the studio in August 2014. Critic score 80. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('c926f9c0-3786-4d87-903f-d3b335bd8b2d', 'review', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2014-03-21', 'day', 'Metacritic 80', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('8f9f44b8-31ca-43c3-af95-2662285f38fd', 'launch', 'c5917502-b231-4497-90ab-bda807315168', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2014-08-26', 'day', 'inFamous First Light releases', 'Development 2014–Aug 2014. The case file marks development start years as approximate. Led by: Not disclosed. Why this Flop Risk: SCEA confirmed a ''reduction in workforce'' at Sucker Punch the week before launch, during Sony''s company-wide plan to cut 5,000 jobs (Engadget). Lead designer Griesemer had left in March (Engadget). A smaller standalone spin-off starring Fetch, on Second Son''s engine and city (Wikipedia). Sales: Not disclosed DLC: Is itself a standalone expansion. Aftermath: The studio started Ghost of Tsushima in 2014, a six-year project. Critic score 75. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('24c295f6-1a14-40a2-af5a-27af4f86fd33', 'review', 'c5917502-b231-4497-90ab-bda807315168', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2014-08-26', 'day', 'Metacritic 75', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('2157c68a-fa85-4c70-8f44-3c8cfc0af97a', 'launch', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{7f9fe320-40c6-48b0-8d73-a8fcec64093f,2cd86b38-d81b-4f7c-9e1e-7ddc7cbe2a37}', '2020-07-17', 'day', 'Ghost of Tsushima releases', 'Development 2014–Jul 2020. The case file marks development start years as approximate. Led by: Nate Fox (game director); Jason Connell (creative/art director). Co-developer: In-house; PC port by Nixxes Software (2024). Why this Flop Risk: Six years in development, the studio''s longest, and a three-week COVID delay from June 26 to July 17 (Wikipedia; Gematsu). A new IP: a feudal-Japan samurai open world, far from inFamous''s superhero action (Wikipedia). The open-world experience carried over; melee swordplay and historical setting were new to the ~160-person team. Leadership was continuous: Fox and Connell led the game, Fleming still ran the studio. Award: The Game Awards 2020 Best Art Direction; D.I.C.E. Adventure Game of the Year. Sales: 2.4M in 3 days; 9.73M by Jul 2022; 13M+ by Sep 2024 (Sony, via Wikipedia) Steam, as printed: 57,934 peak CCU at May 2024 PC launch (SteamDB via Game World Observer). DLC: Legends co-op mode (free, Oct 2020); Director''s Cut with Iki Island (Aug 2021); PC Director''s Cut (May 2024). Aftermath: Film with Chad Stahelski announced in 2021; sequel Ghost of Yōtei announced in 2024. Metacritic 83. The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('56b8fdd8-63e1-462d-9db6-4cc01866f3c8', 'review', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2020-07-17', 'day', 'Metacritic 83', 'The case-file face-off labels this figure Metacritic.', 'confirmed', NULL, NULL),
	('41c2f1f0-460a-4c66-8732-3287af90149d', 'launch', '20f363e5-1f8f-4944-ac78-928a997bcd89', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{2cd86b38-d81b-4f7c-9e1e-7ddc7cbe2a37,7f9fe320-40c6-48b0-8d73-a8fcec64093f}', '2025-10-02', 'day', 'Ghost of Yōtei releases', 'Development 2020–Oct 2025. The case file marks development start years as approximate. Led by: Jason Connell & Nate Fox (co-creative directors). Why this Flop Risk: Same creative leads as Tsushima, and it shipped on its announced Oct 2 date with no delays reported (Shacknews; Wikipedia). Pre-launch, part of the audience called the game ''woke'' over its female lead, and voice actor Erika Ishii blocked hateful messages (LevelUp); separately, a Redditor filmed footage through the studio''s windows (Notebookcheck). On record, Connell told Variety that Atsu fit because ''Onryō are typically stories of vengeance from females'' and the team wanted an underdog origin story; this addressed character, not critics (Insider Gaming). A sequel in the same genre; new protagonist and Ezo setting, same formula. Award: The Game Awards 2025: 5 nominations, no wins. Sales: 3.3M in first month (Sony, Nov 2025); ~5M by Jun 2026 (Alinea estimate); Sony CFO said it beat Tsushima over the same period DLC: Legends co-op (free, Mar 10 2026); Echoes of Sekigahara + Most Wanted ($14.99, Oct 1 2026). Aftermath: Co-founder Brian Fleming stepped down; Connell and Bentley became studio heads on Jan 1, 2026. Critic score 87. Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('37f55100-6258-485b-81c5-642653cd2271', 'review', '20f363e5-1f8f-4944-ac78-928a997bcd89', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2025-10-02', 'day', 'Metacritic 87', 'Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.', 'confirmed', NULL, NULL),
	('0ed61338-20cd-46ad-8fd9-ed3ab1956589', 'launch', 'd78a4af5-257a-452f-991c-1eb2e3f63b1c', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '{}', '2026-10-01', 'day', 'Ghost of Yōtei: Echoes of Sekigahara releases', 'Development 2025–Oct 2026. The case file marks development start years as approximate. Led by: Not disclosed. Why this Flop Risk: Paid story expansion ($14.99, bundled with the Most Wanted roguelike mode) adding a new valley, a new character (Nagato) and Sekigahara flashbacks (VGC). Co-founder and studio head Fleming left before it shipped; the creative leads stayed (VGC Dec 2025). Built on the base game by the same team, with no development problems reported. Sales: Not disclosed DLC: Is the expansion; also sold in the $69.99 Complete Edition. Aftermath: Early read: positive. Push Square gave it 8/10, and Tom''s Guide called it short (under 10 hours) but ''the story expansion Ghost of Yotei desperately needed''.', 'confirmed', NULL, NULL);


--
-- Data for Name: games; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.games VALUES
	('98966785-a949-4383-b3b6-2f781c7b8e70', 'baldurs-gate', 'Baldur''s Gate', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '306d246e-9f57-4ec1-b351-89f914747427', '{}', '{PC}', 'RPG', NULL, NULL, NULL, '1995-01-01', '1998-12-01', 'Dec 1998', 'locked', NULL),
	('3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', 'baldurs-gate-ii', 'Baldur''s Gate II', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '306d246e-9f57-4ec1-b351-89f914747427', '{}', '{PC}', 'RPG', NULL, NULL, NULL, '1998-01-01', '2000-09-01', 'Sep 2000', 'locked', NULL),
	('a9120f7b-060a-466a-b02a-1f8013628a76', 'knights-of-the-old-republic', 'Knights of the Old Republic', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'c203bf6c-b304-48ea-a630-5d8a6411d9bd', '{}', '{Xbox,PC}', NULL, NULL, NULL, NULL, '2000-01-01', '2003-07-01', 'Jul 2003', 'locked', NULL),
	('ee3cab0a-47be-43d8-9c82-54a7d70d19bf', 'jade-empire', 'Jade Empire', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '{}', '{Xbox,PC}', NULL, NULL, NULL, NULL, '2001-01-01', '2005-04-01', 'Apr 2005', 'locked', NULL),
	('f7c01f6e-87a6-4e34-a2f2-cba045e332c3', 'mass-effect', 'Mass Effect', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '{}', '{"Xbox 360",PC,PS3}', 'RPG', NULL, NULL, NULL, '2004-01-01', '2007-11-01', 'Nov 2007', 'locked', NULL),
	('9be43adb-fd71-4739-8d4a-acefa03326a6', 'dragon-age-origins', 'Dragon Age: Origins', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{PC,PS3,"Xbox 360"}', 'RPG', NULL, NULL, NULL, '2004-01-01', '2009-11-01', 'Nov 2009', 'locked', NULL),
	('8fea6c0d-c340-438a-919b-7f11cb6491b1', 'mass-effect-2', 'Mass Effect 2', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{"Xbox 360",PC,PS3}', NULL, NULL, NULL, NULL, '2008-01-01', '2010-01-01', 'Jan 2010', 'locked', NULL),
	('80eb5261-ecb3-467d-9463-a36e227df3d1', 'dragon-age-ii', 'Dragon Age II', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{PC,PS3,"Xbox 360"}', NULL, NULL, NULL, NULL, '2010-01-01', '2011-03-01', 'Mar 2011', 'locked', NULL),
	('99e0aa5f-dac3-453e-bad8-916b3f25a5bb', 'mass-effect-3', 'Mass Effect 3', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{"Xbox 360",PC,PS3,"Wii U"}', 'RPG', NULL, NULL, NULL, '2010-01-01', '2012-03-01', 'Mar 2012', 'locked', NULL),
	('f16469f2-07a1-4d03-92e2-a521f63c2af7', 'dragon-age-inquisition', 'Dragon Age: Inquisition', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{PC,PS4,"Xbox One",PS3,"Xbox 360"}', NULL, NULL, NULL, NULL, '2011-01-01', '2014-11-01', 'Nov 2014', 'locked', NULL),
	('9aedffe9-9c03-4ae4-9fdb-b906a4689c74', 'mass-effect-andromeda', 'Mass Effect: Andromeda', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{"BioWare Montreal"}', '{PC,PS4,"Xbox One"}', NULL, NULL, NULL, NULL, '2012-01-01', '2017-03-01', 'Mar 2017', 'locked', NULL),
	('0481de06-d544-4eea-90e4-13c8eec77e4e', 'anthem', 'Anthem', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{PC,PS4,"Xbox One"}', 'looter shooter', NULL, NULL, NULL, '2012-01-01', '2019-02-01', 'Feb 2019', 'locked', NULL),
	('5dcc1411-220a-4639-8afa-d8ece849f930', 'dragon-age-the-veilguard', 'Dragon Age: The Veilguard', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '{}', '{PC,PS5,"Xbox Series X|S"}', NULL, NULL, NULL, NULL, '2015-01-01', '2024-10-01', 'Oct 2024', 'locked', NULL),
	('bb2a0600-05ad-45aa-80b5-fccae3c64aa4', 'gears-of-war', 'Gears of War', '8aac8d3a-a521-498f-b625-6b4d05741955', NULL, '{}', '{"Xbox 360"}', 'shooter', NULL, NULL, NULL, NULL, '2006-01-01', '2006', 'locked', NULL),
	('c9db5d0a-4d32-42df-9605-6c8938887611', 'gears-of-war-2', 'Gears of War 2', '8aac8d3a-a521-498f-b625-6b4d05741955', NULL, '{}', '{"Xbox 360"}', 'shooter', NULL, NULL, NULL, NULL, '2008-01-01', '2008', 'locked', NULL),
	('87c1bab3-def0-4c38-a898-b83993b634ab', 'gears-of-war-3', 'Gears of War 3', '8aac8d3a-a521-498f-b625-6b4d05741955', NULL, '{}', '{"Xbox 360"}', 'shooter', NULL, NULL, NULL, NULL, '2011-01-01', '2011', 'locked', NULL),
	('e491d770-68b2-44fb-9192-942d004f5e6b', 'gears-of-war-judgment', 'Gears of War: Judgment', '8aac8d3a-a521-498f-b625-6b4d05741955', NULL, '{"People Can Fly"}', '{}', 'shooter', NULL, NULL, NULL, NULL, '2013-01-01', '2013', 'locked', NULL),
	('4b61b788-9671-40ac-8989-770a045e5695', 'gears-of-war-ultimate-edition', 'Gears of War: Ultimate Edition', '2fe5cd26-6e6d-42fe-9157-903417faff45', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '{}', '{"Xbox One",PC}', 'shooter', NULL, NULL, NULL, '2014-01-01', '2015-08-01', 'Aug 2015', 'locked', NULL),
	('b8abc55b-357f-499f-9aea-0e5bc17fd343', 'gears-of-war-4', 'Gears of War 4', '2fe5cd26-6e6d-42fe-9157-903417faff45', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '{}', '{"Xbox One",PC}', 'shooter', NULL, NULL, NULL, '2014-01-01', '2016-10-01', 'Oct 2016', 'locked', NULL),
	('873f30db-91ad-44ac-a2da-250067c5be58', 'gears-5', 'Gears 5', '2fe5cd26-6e6d-42fe-9157-903417faff45', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '{}', '{"Xbox One",PC,"Xbox Series X|S"}', 'shooter', NULL, NULL, NULL, '2016-01-01', '2019-09-01', 'Sep 2019', 'locked', NULL),
	('2cccb36f-621b-4d44-a2d0-00bd7a492c5e', 'gears-tactics', 'Gears Tactics', '2fe5cd26-6e6d-42fe-9157-903417faff45', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '{"Splash Damage"}', '{PC,"Xbox One","Xbox Series X|S"}', 'turn-based tactics', NULL, NULL, NULL, '2017-01-01', '2020-04-01', 'Apr 2020', 'locked', NULL),
	('f0758d39-27e7-4426-bf5f-ada2d556a06b', 'gears-of-war-reloaded', 'Gears of War: Reloaded', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'c55be7dc-b1ac-43ae-acee-57879fabd99e', '{"Sumo Digital",Disbelief}', '{"Xbox Series X|S",PC,PS5}', 'shooter', NULL, NULL, NULL, '2024-01-01', '2025-08-01', 'Aug 2025', 'locked', NULL),
	('b64e2c94-09df-4270-8f06-17dcb9300641', 'gears-of-war-e-day', 'Gears of War: E-Day', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'c55be7dc-b1ac-43ae-acee-57879fabd99e', '{"People Can Fly"}', '{"Xbox Series X|S",PC}', 'shooter', NULL, NULL, NULL, '2020-01-01', '2026-10-06', 'October 6, 2026', 'post_launch', NULL),
	('5d2c0591-379f-4d0d-a69a-bc2c211a1592', 'halo-3', 'Halo 3', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '6e08c437-7329-41a8-9591-3d1ed2c1df1e', '{}', '{"Xbox 360"}', NULL, NULL, NULL, NULL, '2004-01-01', '2007-09-25', 'Sep 2007', 'locked', NULL),
	('9e63a996-7346-4494-acd2-aee4058410b3', 'halo-3-odst', 'Halo 3: ODST', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '6e08c437-7329-41a8-9591-3d1ed2c1df1e', '{}', '{"Xbox 360"}', NULL, NULL, NULL, NULL, '2008-01-01', '2009-09-22', 'Sep 2009', 'locked', NULL),
	('b4d45472-b20c-4db9-86b7-1b503a407529', 'halo-reach', 'Halo: Reach', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '6e08c437-7329-41a8-9591-3d1ed2c1df1e', '{"In-house; Certain Affinity on Defiant Map Pack"}', '{"Xbox 360"}', NULL, NULL, NULL, NULL, '2007-01-01', '2010-09-14', 'Sep 2010', 'locked', NULL),
	('4adf1769-ba19-4054-b2fb-d8aeb252af6b', 'destiny', 'Destiny', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{}', '{PS4,PS3,"Xbox One","Xbox 360"}', NULL, NULL, NULL, NULL, '2010-01-01', '2014-09-09', 'Sep 2014', 'locked', NULL),
	('a3ba49f5-46f9-47bc-96a5-2ba18eff9538', 'destiny-2', 'Destiny 2', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{}', '{PS4,"Xbox One",PC}', NULL, NULL, NULL, NULL, '2015-01-01', '2017-09-06', 'Sep 2017', 'locked', NULL),
	('045df4f7-2428-4ad8-8dfa-9d220cfd70e6', 'destiny-2-forsaken', 'Destiny 2: Forsaken', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{}', '{PS4,"Xbox One",PC}', NULL, NULL, NULL, NULL, '2017-01-01', '2018-09-04', 'Sep 2018', 'locked', NULL),
	('7dbe48cf-9638-4a8b-ac56-4a311d4b8682', 'destiny-2-the-witch-queen', 'Destiny 2: The Witch Queen', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '7584d24e-14d6-4de0-a903-1086629151f0', '{}', '{PS4,PS5,"Xbox One","Xbox Series X/S",PC}', NULL, NULL, NULL, NULL, '2020-01-01', '2022-02-22', 'Feb 2022', 'locked', NULL),
	('a5d23888-23d5-4492-991e-fb45fca728f5', 'destiny-2-lightfall', 'Destiny 2: Lightfall', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '7584d24e-14d6-4de0-a903-1086629151f0', '{}', '{PS4,PS5,"Xbox One","Xbox Series X/S",PC}', NULL, NULL, NULL, NULL, '2020-01-01', '2023-02-28', 'Feb 2023', 'locked', NULL),
	('06d75d3f-290f-4620-abbd-950ebd045291', 'destiny-2-the-final-shape', 'Destiny 2: The Final Shape', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '7584d24e-14d6-4de0-a903-1086629151f0', '{}', '{PS4,PS5,"Xbox One","Xbox Series X/S",PC}', NULL, NULL, NULL, NULL, '2021-01-01', '2024-06-04', 'Jun 2024', 'locked', NULL),
	('20493ca8-1849-4979-bacb-d5fb81b511a9', 'destiny-2-the-edge-of-fate', 'Destiny 2: The Edge of Fate', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '7584d24e-14d6-4de0-a903-1086629151f0', '{}', '{PS4,PS5,"Xbox One","Xbox Series X/S",PC}', NULL, NULL, NULL, NULL, '2023-01-01', '2025-07-15', 'Jul 2025', 'locked', NULL),
	('5141faf9-f68c-45c7-9d65-6442c68b137e', 'marathon', 'Marathon', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{}', '{PS5,"Xbox Series X/S",PC}', NULL, NULL, NULL, NULL, '2020-01-01', '2026-03-05', 'Mar 2026', 'locked', NULL),
	('2ad5e928-74d4-474f-9e6d-e136b34bb86c', 'call-of-duty-4-modern-warfare', 'Call of Duty 4: Modern Warfare', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"In-house (Wii port by Treyarch, 2009)"}', '{PC,PS3,"Xbox 360"}', NULL, NULL, NULL, NULL, '2005-01-01', '2007-11-05', 'Nov 2007', 'locked', NULL),
	('43c3f98d-3c41-4483-9def-18946ea71239', 'call-of-duty-modern-warfare-2', 'Call of Duty: Modern Warfare 2', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{}', '{PC,PS3,"Xbox 360"}', NULL, NULL, NULL, NULL, '2007-01-01', '2009-11-10', 'Nov 2009', 'locked', NULL),
	('1a11e9a4-6839-4cd0-b405-0880813ec897', 'call-of-duty-modern-warfare-3', 'Call of Duty: Modern Warfare 3', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"Sledgehammer Games (co-developer); Raven Software (multiplayer); Treyarch (Wii)"}', '{PC,PS3,"Xbox 360",Wii}', NULL, NULL, NULL, NULL, '2010-01-01', '2011-11-08', 'Nov 2011', 'locked', NULL),
	('1d514963-17af-4915-a3b2-3533929319ea', 'call-of-duty-ghosts', 'Call of Duty: Ghosts', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"Neversoft (Extinction), Raven Software (multiplayer), Certain Affinity, Treyarch (Wii U)"}', '{PC,PS3,"Xbox 360","Wii U",PS4,"Xbox One"}', NULL, NULL, NULL, NULL, '2011-01-01', '2013-11-05', 'Nov 2013', 'locked', NULL),
	('e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', 'call-of-duty-infinite-warfare', 'Call of Duty: Infinite Warfare', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"Raven Software (assist)"}', '{PC,PS4,"Xbox One"}', NULL, NULL, NULL, NULL, '2014-01-01', '2016-11-04', 'Nov 2016', 'locked', NULL),
	('079dcf5c-b3cf-466d-805a-bea6ce35b1db', 'call-of-duty-modern-warfare-2019', 'Call of Duty: Modern Warfare (2019)', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"In-house with support studios (Beenox PC)"}', '{PC,PS4,"Xbox One"}', NULL, NULL, NULL, NULL, '2016-01-01', '2019-10-25', 'Oct 2019', 'locked', NULL),
	('b52f2217-8ccd-43db-afca-77a2e907c254', 'call-of-duty-warzone', 'Call of Duty: Warzone', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"Raven Software (co-developer)"}', '{PC,PS4,"Xbox One"}', NULL, NULL, NULL, NULL, '2018-01-01', '2020-03-10', 'Mar 2020', 'locked', NULL),
	('26efeb82-5332-448b-a03a-ec4e07075d9a', 'call-of-duty-modern-warfare-ii-2022', 'Call of Duty: Modern Warfare II (2022)', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"Raven Software (Warzone 2.0)"}', '{PC,PS4,PS5,"Xbox One","Xbox Series X/S"}', NULL, NULL, NULL, NULL, '2020-01-01', '2022-10-28', 'Oct 2022', 'locked', NULL),
	('9f3f7c62-f713-4118-9332-29de83ab7f3b', 'call-of-duty-modern-warfare-4', 'Call of Duty: Modern Warfare 4', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '{"10 support studios incl. Treyarch, Sledgehammer, Raven; Beenox (PC); Digital Legends (Switch 2)"}', '{PC,PS5,"Xbox Series X/S","Switch 2"}', NULL, NULL, NULL, NULL, '2023-01-01', '2026-10-23', 'Oct 23, 2026', 'post_launch', NULL),
	('77deb70d-23ac-4cff-a0e0-793828dd829d', 'resistance-fall-of-man', 'Resistance: Fall of Man', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2004-01-01', '2006-11-17', 'Nov 2006', 'locked', NULL),
	('fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', 'ratchet-and-clank-future-tools-of-destruction', 'Ratchet & Clank Future: Tools of Destruction', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2006-01-01', '2007-10-23', 'Oct 2007', 'locked', NULL),
	('96227f59-f8c1-46e4-8316-686dba48d84e', 'resistance-2', 'Resistance 2', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2007-01-01', '2008-11-04', 'Nov 2008', 'locked', NULL),
	('64dd4cc9-c986-457f-a456-6adf4fd46c98', 'ratchet-and-clank-future-a-crack-in-time', 'Ratchet & Clank Future: A Crack in Time', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2008-01-01', '2009-10-27', 'Oct 2009', 'locked', NULL),
	('1791d13e-fc52-4de7-90dc-971684ccf13a', 'resistance-3', 'Resistance 3', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2009-01-01', '2011-09-06', 'Sep 2011', 'locked', NULL),
	('80206d75-4905-4c38-a132-d29c3ab6128e', 'fuse', 'Fuse', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '34addf38-eb25-47e2-a75c-bffce4fd77aa', '{}', '{PS3,"Xbox 360"}', NULL, NULL, NULL, NULL, '2010-01-01', '2013-05-28', 'May 2013', 'locked', NULL),
	('26c0cac3-2572-449a-8964-e8e7b50cba66', 'sunset-overdrive', 'Sunset Overdrive', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'a93fbcdd-352d-4a61-8313-d80a07bd8880', '{"In-house (PC port: Blind Squirrel Games, 2018)"}', '{"Xbox One","PC (2018)"}', NULL, NULL, NULL, NULL, '2011-01-01', '2014-10-28', 'Oct 2014', 'locked', NULL),
	('d14a4c67-556c-40b1-8fec-6758db327529', 'ratchet-and-clank-2016', 'Ratchet & Clank (2016)', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{"Insomniac Burbank + North Carolina"}', '{PS4}', NULL, NULL, NULL, NULL, '2014-01-01', '2016-04-12', 'Apr 2016', 'locked', NULL),
	('d6e23995-054e-44e1-af5f-3609d9c54352', 'marvels-spider-man', 'Marvel''s Spider-Man', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{"In-house (PC: Nixxes Software)"}', '{PS4,"PS5 (2020)","PC (2022)"}', NULL, NULL, NULL, NULL, '2014-01-01', '2018-09-07', 'Sep 2018', 'locked', NULL),
	('cb5c0dcf-ecb8-4127-96dd-d74ab5750760', 'marvels-spider-man-miles-morales', 'Marvel''s Spider-Man: Miles Morales', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{"In-house (PC: Nixxes Software)"}', '{PS4,PS5,"PC (2022)"}', NULL, NULL, NULL, NULL, '2018-01-01', '2020-11-12', 'Nov 2020', 'locked', NULL),
	('39355d41-6aa1-4576-aeb8-f0e38e45c0ca', 'ratchet-and-clank-rift-apart', 'Ratchet & Clank: Rift Apart', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{"In-house (PC: Nixxes Software)"}', '{PS5,"PC (2023)"}', NULL, NULL, NULL, NULL, '2019-01-01', '2021-06-11', 'Jun 2021', 'locked', NULL),
	('186c0eda-71a5-4d07-9f35-b1b234a2ff8e', 'marvels-spider-man-2', 'Marvel''s Spider-Man 2', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{"In-house (PC: Nixxes Software)"}', '{PS5,"PC (2025)"}', NULL, NULL, NULL, NULL, '2019-01-01', '2023-10-20', 'Oct 2023', 'locked', NULL),
	('08856597-8458-441c-b363-f966e2eec895', 'marvels-wolverine', 'Marvel''s Wolverine', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{}', '{PS5}', NULL, NULL, NULL, NULL, '2021-01-01', '2026-09-15', 'Sep 15, 2026', 'post_launch', NULL),
	('5c159d5d-2864-48b2-80c7-1d2a6aefcc52', 'forza-horizon', 'Forza Horizon', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'a93fbcdd-352d-4a61-8313-d80a07bd8880', '{"Turn 10 Studios (additional work, physics/handling tech)"}', '{X360}', NULL, NULL, NULL, NULL, '2010-01-01', '2012-10-23', 'Oct 2012', 'locked', NULL),
	('e2572bc1-052c-4121-b2ba-70c23bd576f5', 'forza-horizon-2', 'Forza Horizon 2', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'a93fbcdd-352d-4a61-8313-d80a07bd8880', '{"Sumo Digital (led Xbox 360 version), Turn 10 Studios"}', '{XONE,X360}', NULL, NULL, NULL, NULL, '2012-01-01', '2014-09-30', 'Sep 2014', 'locked', NULL),
	('dbaddc6a-718c-404f-8b1d-4ac80590d4a2', 'forza-horizon-3', 'Forza Horizon 3', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'a93fbcdd-352d-4a61-8313-d80a07bd8880', '{"Turn 10 Studios (additional development)"}', '{XONE,PC}', NULL, NULL, NULL, NULL, '2014-01-01', '2016-09-27', 'Sep 2016', 'locked', NULL),
	('b75faae0-9d9c-48f7-b198-93d298297b13', 'forza-horizon-4', 'Forza Horizon 4', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'a93fbcdd-352d-4a61-8313-d80a07bd8880', '{}', '{XONE,PC}', NULL, NULL, NULL, NULL, '2016-01-01', '2018-10-02', 'Oct 2018', 'locked', NULL),
	('78395fec-848b-44e1-a143-a3987a5ac775', 'forza-horizon-5', 'Forza Horizon 5', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'c55be7dc-b1ac-43ae-acee-57879fabd99e', '{"Sumo Digital (additional work); Panic Button (PS5 port, 2025)"}', '{XSX,XONE,PC,PS5}', NULL, NULL, NULL, NULL, '2018-01-01', '2021-11-09', 'Nov 2021', 'locked', NULL),
	('57707db5-197f-46a7-80d4-b5b2375158a9', 'forza-horizon-6', 'Forza Horizon 6', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'c55be7dc-b1ac-43ae-acee-57879fabd99e', '{"Turn 10 Studios (assisted after ending Forza Motorsport support, Dec 2025)"}', '{XSX,PC}', NULL, NULL, NULL, NULL, '2021-01-01', '2026-05-19', 'May 2026', 'post_launch', NULL),
	('2c2f6d59-b112-4cc0-a56b-9674f26a4ffa', 'fable', 'Fable', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'c55be7dc-b1ac-43ae-acee-57879fabd99e', '{"Eidos-Montréal, Third Kind Games, Blizzard (art/cinematics), as reported"}', '{XSX,PC,PS5}', NULL, NULL, NULL, NULL, '2017-01-01', '2027-02-23', 'Feb 23, 2027', 'post_launch', NULL),
	('714133c0-6bec-4283-89c6-7400984cfd04', 'grand-theft-auto-iv', 'Grand Theft Auto IV', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar North lead (~220 core) with Rockstar studios worldwide (1,000+ total)"}', '{PS3,"Xbox 360",PC}', NULL, NULL, NULL, NULL, '2004-01-01', '2008-04-29', 'Apr 2008', 'locked', NULL),
	('bebdeeef-7db5-4cc4-aa19-562afee9fe89', 'red-dead-redemption', 'Red Dead Redemption', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar Leeds, Rockstar New England, Rockstar North, Rockstar Toronto"}', '{PS3,"Xbox 360"}', NULL, NULL, NULL, NULL, '2005-01-01', '2010-05-18', 'May 2010', 'locked', NULL),
	('3cb022ab-1979-469e-b8ef-f311f21ad2d9', 'max-payne-3', 'Max Payne 3', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar Vancouver, London, Toronto and New England, with San Diego, Leeds and North; Remedy consulted"}', '{PS3,"Xbox 360",PC}', NULL, NULL, NULL, NULL, '2008-01-01', '2012-05-15', 'May 2012', 'locked', NULL),
	('47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'grand-theft-auto-v', 'Grand Theft Auto V', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar North lead with Rockstar studios worldwide (1,000+ staff)"}', '{PS3,"Xbox 360",PS4,"Xbox One",PC,PS5,"Xbox Series X|S"}', NULL, NULL, NULL, NULL, '2008-01-01', '2013-09-17', 'Sep 2013', 'locked', NULL),
	('43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', 'grand-theft-auto-online', 'Grand Theft Auto Online', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar North with the Rockstar studio network"}', '{PS3,"Xbox 360",PS4,"Xbox One",PC,PS5,"Xbox Series X|S"}', NULL, NULL, NULL, NULL, '2008-01-01', '2013-10-01', 'Oct 2013', 'locked', NULL),
	('f16304da-9329-4d45-914f-e66740c28b5d', 'red-dead-redemption-2', 'Red Dead Redemption 2', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"All Rockstar studios merged into one ~1,600-person team (~2,000 overall)"}', '{PS4,"Xbox One",PC,Stadia}', NULL, NULL, NULL, NULL, '2010-01-01', '2018-10-26', 'Oct 2018', 'locked', NULL),
	('c9fbfbb8-4fdf-498e-a615-f3d8771e8b14', 'red-dead-online', 'Red Dead Online', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar studio network (shared RDR2 team)"}', '{PS4,"Xbox One",PC,Stadia}', NULL, NULL, NULL, NULL, '2010-01-01', '2018-11-27', 'Nov 2018 (beta)', 'locked', NULL),
	('182bd57d-beaa-4c9f-bb79-13b3ca888643', 'grand-theft-auto-the-trilogy-the-definitive-edition', 'Grand Theft Auto: The Trilogy – The Definitive Edition', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Grove Street Games (lead); Video Games Deluxe (mobile ports and post-release work)"}', '{Switch,PS4,PS5,"Xbox One","Xbox Series X|S",PC,iOS,Android}', NULL, NULL, NULL, NULL, '2019-01-01', '2021-11-11', 'Nov 2021', 'locked', NULL),
	('f4c2e781-cd59-479e-85ef-3bbe4dcbfd0d', 'grand-theft-auto-vi', 'Grand Theft Auto VI', '74796b39-652b-4365-9f0f-e4cc3052e37b', '1474babd-f56a-43f7-b92c-0c9663d0ae63', '{"Rockstar North lead with the Rockstar studio network (12 offices)"}', '{PS5,"Xbox Series X|S"}', NULL, NULL, NULL, NULL, '2018-01-01', '2026-11-19', 'Nov 19, 2026', 'post_launch', NULL),
	('d2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', 'sly-2-band-of-thieves', 'Sly 2: Band of Thieves', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS2}', NULL, NULL, NULL, NULL, '2002-01-01', '2004-09-14', 'Sep 2004', 'locked', NULL),
	('d0263f68-88b5-4485-9deb-03eaa585191a', 'sly-3-honor-among-thieves', 'Sly 3: Honor Among Thieves', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS2}', NULL, NULL, NULL, NULL, '2004-01-01', '2005-09-26', 'Sep 2005', 'locked', NULL),
	('b1083685-8fe7-410f-8c43-989bb1522db8', 'infamous', 'inFamous', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2006-01-01', '2009-05-26', 'May 2009', 'locked', NULL),
	('56cd1b70-8056-4728-8d96-1d9b57fa9ca3', 'infamous-2', 'inFamous 2', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS3}', NULL, NULL, NULL, NULL, '2009-01-01', '2011-06-07', 'Jun 2011', 'locked', NULL),
	('ef9dc26b-001b-41cc-bae7-64e7a2879349', 'infamous-second-son', 'inFamous Second Son', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS4}', NULL, NULL, NULL, NULL, '2011-01-01', '2014-03-21', 'Mar 2014', 'locked', NULL),
	('c5917502-b231-4497-90ab-bda807315168', 'infamous-first-light', 'inFamous First Light', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '16daf8c2-1580-47a7-a799-efca22d0f299', '{}', '{PS4}', NULL, NULL, NULL, NULL, '2014-01-01', '2014-08-26', 'Aug 2014', 'locked', NULL),
	('932dfcda-b821-47e3-adb0-d2fc5244adee', 'ghost-of-tsushima', 'Ghost of Tsushima', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{"In-house; PC port by Nixxes Software (2024)"}', '{PS4,PS5,PC}', NULL, NULL, NULL, NULL, '2014-01-01', '2020-07-17', 'Jul 2020', 'locked', NULL),
	('20f363e5-1f8f-4944-ac78-928a997bcd89', 'ghost-of-yotei', 'Ghost of Yōtei', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{}', '{PS5}', NULL, NULL, NULL, NULL, '2020-01-01', '2025-10-02', 'Oct 2025', 'locked', NULL),
	('d78a4af5-257a-452f-991c-1eb2e3f63b1c', 'ghost-of-yotei-echoes-of-sekigahara', 'Ghost of Yōtei: Echoes of Sekigahara', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '78e28d07-d2ea-4990-954a-080bcb8f1211', '{}', '{PS5}', NULL, NULL, NULL, NULL, '2025-01-01', '2026-10-01', 'Oct 2026', 'post_launch', NULL);


--
-- Data for Name: ingest_runs; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: ingest_schedule; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: metrics; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.metrics VALUES
	('ef92749e-c9a3-4ac7-a7c9-5ed5857498e6', '98966785-a949-4383-b3b6-2f781c7b8e70', 'critic_avg', 91, '1998-12-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('03714d20-dc4e-4d2c-b1f0-f66a7c1ee138', '98966785-a949-4383-b3b6-2f781c7b8e70', 'units_sold', 2.8, '1998-12-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('80e5ef8f-f34a-4699-ace7-720e2cf51435', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', 'critic_avg', 95, '2000-09-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('5028af68-f9c0-4ea8-8c5a-dd1d6fcf7265', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', 'units_sold', 2, '2000-09-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('91ea03ac-cf7b-4235-af09-f96703f4414d', 'a9120f7b-060a-466a-b02a-1f8013628a76', 'critic_avg', 93, '2003-07-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('57c73fb1-8d08-4945-a337-85e49048688f', 'a9120f7b-060a-466a-b02a-1f8013628a76', 'units_sold', 3.2, '2003-07-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('34519e05-b0c9-41e6-8c3d-a924197c288a', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', 'critic_avg', 89, '2005-04-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('61afcae8-aade-41bd-ad25-eb13ad9b2a84', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', 'units_sold', 0.5, '2005-04-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('8fd078f0-75ef-4f06-af80-307871a57af5', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', 'critic_avg', 91, '2007-11-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('7e8b2f09-03bb-4bdc-874a-4ba72ef099e3', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', 'units_sold', 1.6, '2007-11-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('61596b7f-0354-46a5-b5db-4189409b2679', '9be43adb-fd71-4739-8d4a-acefa03326a6', 'critic_avg', 91, '2009-11-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('8bdcc9ce-134b-4db1-954f-078ce1602b60', '9be43adb-fd71-4739-8d4a-acefa03326a6', 'units_sold', 3.2, '2009-11-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('f95d7825-0a22-4e99-ad97-9441371a9705', '8fea6c0d-c340-438a-919b-7f11cb6491b1', 'critic_avg', 96, '2010-01-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('7b6c9192-b7c8-4490-87a5-6a172f1caada', '8fea6c0d-c340-438a-919b-7f11cb6491b1', 'units_sold', 2, '2010-01-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('86d37df7-0e96-4438-b526-d87af977debd', '80eb5261-ecb3-467d-9463-a36e227df3d1', 'critic_avg', 82, '2011-03-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('72a685a6-9024-4475-8ad9-8c0d9e2ed131', '80eb5261-ecb3-467d-9463-a36e227df3d1', 'units_sold', 2, '2011-03-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('e4174152-af5c-4e6e-aee9-348645b7ab24', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', 'critic_avg', 89, '2012-03-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('25af2a7c-62b5-4637-b4fc-841081c380dd', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', 'units_sold', 3.5, '2012-03-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('726ffdb9-a29d-415f-8bde-00343671b1e4', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', 'critic_avg', 89, '2014-11-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('9da6ae7d-98f7-4065-8054-6005042c8016', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', 'units_sold', 12, '2014-11-01', 'acd8af95-2944-45bd-a718-2761f2717a75'),
	('4526093c-911e-4464-8b66-79f178ef6d54', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', 'critic_avg', 76, '2017-03-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('63019cac-0f50-4874-b2ec-79fc9788183e', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'critic_avg', 57, '2019-02-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('b965588e-443f-4abf-9634-4066c72ae63d', '5dcc1411-220a-4639-8afa-d8ece849f930', 'critic_avg', 82, '2024-10-01', '38bbf406-1257-4e0b-a59a-1db275ba51ee'),
	('47d15560-70bc-4f13-b52a-035b830c70ed', '5dcc1411-220a-4639-8afa-d8ece849f930', 'steam_peak', 70400, '2024-10-01', '08bd91c4-7d55-4d71-a178-70f8c35e8d19'),
	('f7bcf0c4-89aa-44fa-9314-a6073f987dea', '5dcc1411-220a-4639-8afa-d8ece849f930', 'owner_review_pct', 79, '2024-10-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('91d5f096-175b-4394-b273-0a4b5612bcc2', 'bb2a0600-05ad-45aa-80b5-fccae3c64aa4', 'critic_avg', 94, '2006-01-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('a2aa1710-58ab-44a7-930d-b77d6e50d62c', 'c9db5d0a-4d32-42df-9605-6c8938887611', 'critic_avg', 93, '2008-01-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('ee2ea6a9-da18-4704-96f6-28d9a22333db', '87c1bab3-def0-4c38-a898-b83993b634ab', 'critic_avg', 91, '2011-01-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('f4f771af-08ee-4a2a-9d30-073c13417542', 'e491d770-68b2-44fb-9192-942d004f5e6b', 'critic_avg', 79, '2013-01-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('5d9d4661-ef58-4650-a40d-b789c710b320', '4b61b788-9671-40ac-8989-770a045e5695', 'critic_avg', 82, '2015-08-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('96429b7b-7844-4f7e-9b58-a9ae2d28ff79', 'b8abc55b-357f-499f-9aea-0e5bc17fd343', 'critic_avg', 84, '2016-10-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('9c3b73bd-ba2e-4e48-95b8-f8c5dfd69f87', '873f30db-91ad-44ac-a2da-250067c5be58', 'critic_avg', 84, '2019-09-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('bed1cd3c-a00d-432b-8b16-be48727727ef', '873f30db-91ad-44ac-a2da-250067c5be58', 'steam_peak', 10196, '2019-09-01', '08bd91c4-7d55-4d71-a178-70f8c35e8d19'),
	('70313eba-86c0-410b-8c6a-61f7a231d73c', '2cccb36f-621b-4d44-a2d0-00bd7a492c5e', 'critic_avg', 80, '2020-04-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('663a6d3c-ad89-44e3-ac9b-1fde9414e431', '2cccb36f-621b-4d44-a2d0-00bd7a492c5e', 'steam_peak', 4819, '2020-04-01', '08bd91c4-7d55-4d71-a178-70f8c35e8d19'),
	('c0a76f8e-ca5b-409d-b213-5d58ff47fc1a', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', 'critic_avg', 79, '2025-08-01', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('d1927d5d-90d2-4bf8-a59b-d01dd8775e07', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', 'steam_peak', 7351, '2025-08-01', '08bd91c4-7d55-4d71-a178-70f8c35e8d19'),
	('e59bc042-0cb0-4478-b89f-435b04894202', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', 'owner_review_pct', 50, '2025-08-01', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('a1fc1c66-fa43-478a-aa41-3729191de9dc', 'b64e2c94-09df-4270-8f06-17dcb9300641', 'critic_avg', 87, '2026-10-06', '88b9c72a-6403-4d02-ba1e-c8dc4e679c9b'),
	('799c96af-faaf-4f53-ab82-4fea1a3cfac9', 'b64e2c94-09df-4270-8f06-17dcb9300641', 'steam_peak', 31517, '2026-10-06', '08bd91c4-7d55-4d71-a178-70f8c35e8d19'),
	('a74d259a-1115-4a60-85df-eb1fcd1b6a84', 'b64e2c94-09df-4270-8f06-17dcb9300641', 'steam_peak', 22084, NULL, '08bd91c4-7d55-4d71-a178-70f8c35e8d19'),
	('84bbc6a8-9bf6-4966-9ef9-4467822ba35d', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', 'critic_avg', 94, '2007-09-25', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('f197afeb-53e2-47a3-baa8-bb48c6846771', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', 'units_sold', 14.5, '2007-09-25', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('ab75df7e-2e0f-4fea-b5a7-4f19e5d40003', '9e63a996-7346-4494-acd2-aee4058410b3', 'critic_avg', 83, '2009-09-22', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('7d11df3f-ae7c-404a-b32a-f445a855b029', '9e63a996-7346-4494-acd2-aee4058410b3', 'units_sold', 3, '2009-09-22', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('2f930d9d-ebc4-46bf-b122-6645557065c5', 'b4d45472-b20c-4db9-86b7-1b503a407529', 'critic_avg', 91, '2010-09-14', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('9ae00d55-7175-40a8-b08d-f771b73a943c', 'b4d45472-b20c-4db9-86b7-1b503a407529', 'units_sold', 4.7, '2010-09-14', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('19c1e371-3b79-4e61-b633-81c1c99a48a7', '4adf1769-ba19-4054-b2fb-d8aeb252af6b', 'critic_avg', 76, '2014-09-09', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('34a68c00-2879-45cb-b305-5c2707ed8702', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', 'critic_avg', 85, '2017-09-06', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('756fe964-9cc6-49dd-bb3c-1e962e52549c', '045df4f7-2428-4ad8-8dfa-9d220cfd70e6', 'critic_avg', 82, '2018-09-04', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('cf7f2208-8e06-4edc-a2ee-ff1bf10d32c4', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', 'critic_avg', 87, '2022-02-22', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('1d2fc4fa-2afc-481a-9aaa-963b726aa933', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', 'steam_peak', 289895, '2022-02-01', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('738c01a0-d78c-4488-a5e3-f85abb7370de', 'a5d23888-23d5-4492-991e-fb45fca728f5', 'critic_avg', 69, '2023-02-28', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('df497559-a882-418a-b9f4-7bb5e1edaece', '06d75d3f-290f-4620-abbd-950ebd045291', 'critic_avg', 90, '2024-06-04', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('61d76d64-e436-4aa9-958b-5f1395d6c098', '20493ca8-1849-4979-bacb-d5fb81b511a9', 'critic_avg', 62, '2025-07-15', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('08bfca97-5094-4dc8-ac26-7f7b8a3d3ba4', '5141faf9-f68c-45c7-9d65-6442c68b137e', 'critic_avg', 81, '2026-03-05', '9501dc32-9ed1-4208-b61c-53b06ecc88ad'),
	('01fdae07-f50f-440d-9a3c-c16605299e08', '5141faf9-f68c-45c7-9d65-6442c68b137e', 'units_sold', 1.2, '2026-03-05', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('b1a9bd1c-0ac0-45a5-810d-d7cc81c75470', '5141faf9-f68c-45c7-9d65-6442c68b137e', 'steam_peak', 143300, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('9ccda992-4237-4b69-a3a5-00d3ec8ff489', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', 'critic_avg', 94, '2007-11-05', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('4e23089a-c58b-432e-a4ee-c1d2284b4d49', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', 'units_sold', 15.7, '2007-11-05', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('e9e03c92-6eb6-4618-b332-533ae29f258a', '43c3f98d-3c41-4483-9def-18946ea71239', 'critic_avg', 94, '2009-11-10', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('a3527688-6a7f-450c-92df-5cd752d593b1', '43c3f98d-3c41-4483-9def-18946ea71239', 'units_sold', 22.7, '2009-11-10', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('33f269d6-a3f0-4813-a8a7-851d11237b22', '1a11e9a4-6839-4cd0-b405-0880813ec897', 'critic_avg', 88, '2011-11-08', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('7cddd996-03c6-4962-bfeb-c020838b973c', '1a11e9a4-6839-4cd0-b405-0880813ec897', 'units_sold', 26.5, '2011-11-08', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('0ef2853f-0d28-46b0-81f3-7ca687980079', '1d514963-17af-4915-a3b2-3533929319ea', 'critic_avg', 78, '2013-11-05', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('d9f5ba6c-6836-4dba-8e62-a2c2486690b6', '1d514963-17af-4915-a3b2-3533929319ea', 'units_sold', 19, '2013-11-05', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('e090ec55-0277-48f7-8bcc-277924c8753b', 'e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', 'critic_avg', 77, '2016-11-04', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('5839523a-409f-4cec-afa9-a28f271147b1', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', 'critic_avg', 84, '2019-10-25', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('af1304c8-8ea2-4f43-bb3f-a3e8b2f9b407', 'b52f2217-8ccd-43db-afca-77a2e907c254', 'critic_avg', 80, '2020-03-10', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('2598c44a-077e-4cbd-ba88-a1164d0517b4', 'b52f2217-8ccd-43db-afca-77a2e907c254', 'units_sold', 100, '2020-03-10', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('863c0d16-8b74-4be9-ad55-949370d90d14', '26efeb82-5332-448b-a03a-ec4e07075d9a', 'critic_avg', 75, '2022-10-28', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('82d72efc-768c-4536-b99f-b1fe67df9b1e', '9f3f7c62-f713-4118-9332-29de83ab7f3b', 'critic_avg', 84, '2026-10-23', '9431288b-28e2-4156-8e06-da64f8042f94'),
	('29e7ffe4-2f2f-4d15-987c-f7211eac208b', '9f3f7c62-f713-4118-9332-29de83ab7f3b', 'steam_peak', 115145, '2026-08-21', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('1f5388a2-b859-4857-8ed4-22f3dbcb1e5c', '77deb70d-23ac-4cff-a0e0-793828dd829d', 'critic_avg', 86, '2006-11-17', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('7bae6f19-b04a-41b2-8bd3-42be2391a439', '77deb70d-23ac-4cff-a0e0-793828dd829d', 'units_sold', 2.1, '2006-11-17', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('10af5b9b-39d2-47b0-8302-3a2e4f93a2c9', 'fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', 'critic_avg', 89, '2007-10-23', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('fe7ee383-e1cf-4e47-bd9b-98ca8a23830a', '96227f59-f8c1-46e4-8316-686dba48d84e', 'critic_avg', 87, '2008-11-04', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('8049e758-479d-402e-a250-ad0b711e462b', '96227f59-f8c1-46e4-8316-686dba48d84e', 'units_sold', 3, '2008-11-04', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('f30d1638-6c8e-4e37-998f-29c79669a598', '64dd4cc9-c986-457f-a456-6adf4fd46c98', 'critic_avg', 87, '2009-10-27', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('c9810554-2d50-4d51-9a63-c7927c56655c', '64dd4cc9-c986-457f-a456-6adf4fd46c98', 'units_sold', 1.9, '2009-10-27', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('e7b20569-e444-43b5-b4c9-633dd57cd797', '1791d13e-fc52-4de7-90dc-971684ccf13a', 'critic_avg', 83, '2011-09-06', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('072ca03c-a0d3-4d01-8885-2a2782bed82f', '80206d75-4905-4c38-a132-d29c3ab6128e', 'critic_avg', 63, '2013-05-28', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('0d15df28-0c4b-4091-9e46-2b95f8371d47', '26c0cac3-2572-449a-8964-e8e7b50cba66', 'critic_avg', 81, '2014-10-28', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('bd544e06-6010-4cbd-bf7b-65a323a5a764', '26c0cac3-2572-449a-8964-e8e7b50cba66', 'units_sold', 1.9, '2014-10-28', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('6691b392-68a7-4b0f-8092-463060a57a8d', 'd14a4c67-556c-40b1-8fec-6758db327529', 'critic_avg', 85, '2016-04-12', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('d5fa89c6-c074-4c1a-939f-4daffe738d1f', 'd14a4c67-556c-40b1-8fec-6758db327529', 'units_sold', 7, '2016-04-12', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('01a07e2e-ac91-4b9a-8387-35b9bcdeeb96', 'd6e23995-054e-44e1-af5f-3609d9c54352', 'critic_avg', 87, '2018-09-07', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('15fa8ae7-b2de-4915-8454-9e436176926a', 'd6e23995-054e-44e1-af5f-3609d9c54352', 'units_sold', 20, '2018-09-07', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('fa42eee6-666b-4f5c-bac7-87b0aaa7d99d', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', 'critic_avg', 85, '2020-11-12', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('b5b163f7-fa97-40b4-bd85-1bb2f087962c', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', 'units_sold', 14.4, '2020-11-12', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('45cce45c-6294-4c9c-9ae7-257fe3dc3c2a', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', 'critic_avg', 88, '2021-06-11', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('9a67fffc-e7f0-4d16-ab66-8aa142c0288e', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', 'units_sold', 3.97, '2021-06-11', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('8bb60e98-92af-46de-9c55-9db0b24260dc', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', 'critic_avg', 90, '2023-10-20', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('7ed6710d-bdc7-4d9c-884f-fdf5e6c1bf72', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', 'units_sold', 18, '2023-10-20', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('febb3f8a-9dce-4ba6-9fac-0bd7b1cb9bef', '08856597-8458-441c-b363-f966e2eec895', 'critic_avg', 77, '2026-09-15', '3eca0e0e-90c2-46b9-8297-1d8a08be5400'),
	('bc59db9e-337e-4252-8ac8-98193965c187', '08856597-8458-441c-b363-f966e2eec895', 'units_sold', 2.16, '2026-09-15', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('4904fbdf-50a5-494d-806f-b2c4a5cf54b2', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', 'critic_avg', 85, '2012-10-23', '5460a660-4605-4c1c-9260-e4003485a913'),
	('6962e0db-641b-4db6-8d35-9c955c21f905', 'e2572bc1-052c-4121-b2ba-70c23bd576f5', 'critic_avg', 86, '2014-09-30', '5460a660-4605-4c1c-9260-e4003485a913'),
	('9eef3648-af97-4526-886a-1ce4c73a8746', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', 'critic_avg', 91, '2016-09-27', '5460a660-4605-4c1c-9260-e4003485a913'),
	('63f59b2f-ded8-40b1-9b7a-8c0a40e81a47', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', 'units_sold', 10, '2016-09-27', '2107d776-ff4a-4326-aed8-259db779920d'),
	('c861eaec-c05d-4761-9671-406ec805773e', 'b75faae0-9d9c-48f7-b198-93d298297b13', 'critic_avg', 92, '2018-10-02', '5460a660-4605-4c1c-9260-e4003485a913'),
	('93449fda-b3e5-4ed5-b471-fc9a56fef658', 'b75faae0-9d9c-48f7-b198-93d298297b13', 'units_sold', 24, '2018-10-02', '2107d776-ff4a-4326-aed8-259db779920d'),
	('7cbba3c7-7d44-4890-872d-44f983fb5d65', '78395fec-848b-44e1-a143-a3987a5ac775', 'critic_avg', 92, '2021-11-09', '5460a660-4605-4c1c-9260-e4003485a913'),
	('e3b625da-f241-4660-b578-03b74d1f3370', '78395fec-848b-44e1-a143-a3987a5ac775', 'units_sold', 20, '2021-11-09', '2107d776-ff4a-4326-aed8-259db779920d'),
	('c05e0ec0-a7c6-4210-9014-4a39d281aeff', '57707db5-197f-46a7-80d4-b5b2375158a9', 'critic_avg', 91, '2026-05-19', '5460a660-4605-4c1c-9260-e4003485a913'),
	('d66a13bd-623c-42d3-b513-86a323b80dfa', '57707db5-197f-46a7-80d4-b5b2375158a9', 'units_sold', 6, '2026-05-19', '2107d776-ff4a-4326-aed8-259db779920d'),
	('0480d94e-6fab-4c4f-9d25-0c1638723c00', '714133c0-6bec-4283-89c6-7400984cfd04', 'critic_avg', 98, '2008-04-29', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('bd4ae161-77f8-4ea5-bb91-4ddf866c7bc1', '714133c0-6bec-4283-89c6-7400984cfd04', 'units_sold', 25, '2008-04-29', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('e72716e9-6ffd-4786-89d8-2abd09edbf67', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', 'critic_avg', 95, '2010-05-18', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('7ac57f9e-20f4-4599-86c5-f0fa007e044d', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', 'units_sold', 25, '2010-05-18', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('ea732ef0-60ea-4870-bec1-824defe09031', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', 'critic_avg', 87, '2012-05-15', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('afc1b682-0c52-40b6-9012-874670f9c8f3', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', 'units_sold', 4, '2012-05-15', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('9f36722f-28a5-493b-873e-da181139c8b9', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'critic_avg', 97, '2013-09-17', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('db30a8dc-4901-477d-8996-cb1cf5fe2170', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'units_sold', 230, '2013-09-17', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('e618f152-009f-4502-9a6b-310eab9923e3', '43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', 'critic_avg', 83, '2013-10-01', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('19736b40-8fac-4cc9-8e66-4a4850408b7d', 'f16304da-9329-4d45-914f-e66740c28b5d', 'critic_avg', 97, '2018-10-26', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('42bef5d2-3c9f-46a3-bf66-808d6cf1898e', 'f16304da-9329-4d45-914f-e66740c28b5d', 'units_sold', 87, '2018-10-26', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('6958c9e0-e21c-45e7-929c-f711b5aadb7d', '182bd57d-beaa-4c9f-bb79-13b3ca888643', 'critic_avg', 54, '2021-11-11', '7f937f7b-54fa-4351-9d47-cbb423f063af'),
	('03b6613b-cda2-4585-85c5-668053288d48', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', 'critic_avg', 88, '2004-09-14', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('56baedd7-5d8e-40bc-84d8-2d298462a8a1', 'd0263f68-88b5-4485-9deb-03eaa585191a', 'critic_avg', 83, '2005-09-26', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('a5e7104e-1544-408e-8d79-5b94ec51d87a', 'b1083685-8fe7-410f-8c43-989bb1522db8', 'critic_avg', 85, '2009-05-26', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('b317626b-4674-4ea0-89f7-2344e9172ffe', 'b1083685-8fe7-410f-8c43-989bb1522db8', 'units_sold', 2, '2009-05-26', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('2317f879-a012-425d-a727-df6b82e9b0c7', '56cd1b70-8056-4728-8d96-1d9b57fa9ca3', 'critic_avg', 83, '2011-06-07', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('0c0538ac-07de-4883-9bdc-d1782c035d96', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', 'critic_avg', 80, '2014-03-21', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('e5c9b67f-823d-4ef9-a8dc-95d1cd10eaa1', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', 'units_sold', 6, '2014-03-21', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('145dad46-0402-4010-94c9-f1474519ad13', 'c5917502-b231-4497-90ab-bda807315168', 'critic_avg', 75, '2014-08-26', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('865066a8-2809-4a4c-bc05-274b7273beda', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'critic_avg', 83, '2020-07-17', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('ddab7d60-5e81-4dcb-b64a-e73cd84b1bd3', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'units_sold', 13, '2020-07-17', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('db3fe995-038f-4534-9dc3-11a0e3083a5f', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'steam_peak', 57934, '2024-05-01', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('85533d56-7175-4133-9015-d96455925831', '20f363e5-1f8f-4944-ac78-928a997bcd89', 'critic_avg', 87, '2025-10-02', 'b6ae4fb9-ff53-4e14-beaf-a71b791351e5'),
	('67c422d7-03b6-422d-94ea-303571c2fb77', '20f363e5-1f8f-4944-ac78-928a997bcd89', 'units_sold', 3.3, '2025-10-02', '810511a9-1cf6-499e-a67f-2e0fedd0b693');


--
-- Data for Name: page_views; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: people; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.people VALUES
	('f39b2f2c-bf6b-4b62-af52-85deec3c5e18', 'ray-muzyka', 'Ray Muzyka'),
	('b6bd8e6e-cac7-470f-bd96-17cd16d44b9e', 'greg-zeschuk', 'Greg Zeschuk'),
	('65229897-8b71-4326-907c-e328cebad73d', 'james-ohlen', 'James Ohlen'),
	('0202de2e-9079-4cb0-a4b8-2798c2d5b97d', 'casey-hudson', 'Casey Hudson'),
	('dd5d5df1-3ade-44ee-adbf-1fa42aa69a0f', 'drew-karpyshyn', 'Drew Karpyshyn'),
	('dc0632e9-bbe0-4d0d-93cd-7ff5159e2ca9', 'david-gaider', 'David Gaider'),
	('ee6ac62e-1d3e-4868-beac-51acf8f0c8ee', 'mike-laidlaw', 'Mike Laidlaw'),
	('4ca0c976-4e56-4755-9caf-8ed33e05f7d8', 'mark-darrah', 'Mark Darrah'),
	('80ff10cd-6a9e-4a9b-a0e2-93a7081ce0e5', 'kevin-martens', 'Kevin Martens'),
	('3eb7cdfc-0d29-4981-aa63-9039a68d66c5', 'dan-tudge', 'Dan Tudge'),
	('ece19393-1ba2-499d-ade0-f2a15e3b2a0c', 'mac-walters', 'Mac Walters'),
	('501566f3-6f84-4ab7-a3b9-48291bf721ea', 'jonathan-warner', 'Jonathan Warner'),
	('972facee-b453-491d-a4b9-2c078fa07a7b', 'corinne-busche', 'Corinne Busche'),
	('261458b8-a990-4ffa-bb66-19d923c061c4', 'john-epler', 'John Epler'),
	('818e1f49-3bc1-4834-9944-f34797087ff7', 'rod-fergusson', 'Rod Fergusson'),
	('451e12bd-c601-48ba-a073-461936063545', 'mike-crump', 'Mike Crump'),
	('24d0773d-3fab-4da2-9e06-94b6f1fba8ac', 'bleszinski', 'Bleszinski'),
	('d8bb2d87-c629-459d-bf63-3ddbf48e0d76', 'joseph-staten', 'Joseph Staten'),
	('8d6b78ce-8b89-4053-bc97-ced14b4b70d1', 'marcus-lehto', 'Marcus Lehto'),
	('5d3076d0-f864-4a61-bcb0-a2290e4e4f35', 'jason-jones', 'Jason Jones'),
	('942c923c-e7ad-4107-a72b-e063ff422d74', 'luke-smith', 'Luke Smith'),
	('7ac2fbae-0b76-4dbf-9232-46ed5b02161e', 'mark-noseworthy', 'Mark Noseworthy'),
	('38b806ac-3b5c-41cd-bdb4-0df71a315c37', 'scott-taylor', 'Scott Taylor'),
	('1558ee12-2090-4fe1-b128-cbf938c7cb9b', 'joe-blackburn', 'Joe Blackburn'),
	('fd9b5e43-3a68-4ecf-8369-331ddff5e211', 'tyson-green', 'Tyson Green'),
	('bd9e90c2-368b-4d29-8208-89c51c6417bb', 'catarina-macedo', 'Catarina Macedo'),
	('1826ecec-7a5d-4b0e-a952-470b7f559fff', 'joe-ziegler', 'Joe Ziegler'),
	('adcab706-74af-4fbb-a949-ae8e2a7a48c4', 'jason-west', 'Jason West'),
	('60284ba7-c83c-4d26-b72e-72dddb082892', 'glen-schofield', 'Glen Schofield'),
	('ba04b2c8-1ecb-4d10-9e41-6305d7f5e1d8', 'bret-robbins', 'Bret Robbins'),
	('95f6ffe3-4619-474e-92dc-e7385b5bfe3c', 'stephen-gaghan', 'Stephen Gaghan'),
	('038d69ba-0f8e-42a0-83dc-4e42353b5041', 'jordan-hirsh', 'Jordan Hirsh'),
	('723ff351-e857-492c-a6c1-49f18006126d', 'taylor-kurosaki', 'Taylor Kurosaki'),
	('63ddf178-8203-4ee9-a48a-61b81cc00579', 'jacob-minkoff', 'Jacob Minkoff'),
	('726aba32-e9da-46c6-96d1-41b1d1f0404e', 'mark-grigsby', 'Mark Grigsby'),
	('44a457c7-ff37-48ff-9496-71a50e832e2c', 'jack-ohara', 'Jack O''Hara'),
	('e018d3f2-ff2a-4ce8-9f84-c8d99abeb704', 'jeff-negus', 'Jeff Negus'),
	('e3241532-2682-4b31-ae6b-d53058e3e1a2', 'ted-price', 'Ted Price'),
	('d63e1c54-d99e-467f-a44d-7472d061651d', 'brian-allgeier', 'Brian Allgeier'),
	('d1ca82b4-5b2f-49a0-8b08-c1d0c1042786', 'marcus-smith', 'Marcus Smith'),
	('1354d57f-cd19-4a86-8c64-b4765770e1ba', 'drew-murray', 'Drew Murray'),
	('513b3c2e-cd95-4c8f-a876-ba79a3bc2415', 'shaun-mccabe', 'Shaun McCabe'),
	('371f8fff-d5dc-4716-a9d9-dfae7208b64b', 'chad-dezern', 'Chad Dezern'),
	('16391484-d1b9-4675-a4c1-d956ef141d3a', 'bryan-intihar', 'Bryan Intihar'),
	('7c09a370-2350-4231-8829-c2043df231db', 'brian-horton', 'Brian Horton'),
	('88570372-a027-487e-92f1-21cd69c97a04', 'marcus-smith-creative-director', 'Marcus Smith (creative director)'),
	('c0e5ce64-52f5-402a-92d3-e04cdecda9da', 'mike-daly', 'Mike Daly'),
	('3bbf1fef-6e7a-4b00-b231-4c2bb142d690', 'bryan-intihar-creative-director', 'Bryan Intihar (creative director)'),
	('3f6006a4-4afc-46f1-866e-93f1776d12af', 'ryan-smith', 'Ryan Smith'),
	('52eab4a4-a838-483b-b71d-f7dcdaa17a9e', 'gavin-raeburn', 'Gavin Raeburn'),
	('d2c5f85c-e62f-45d6-ae3c-43df31306ef9', 'ralph-fulton', 'Ralph Fulton'),
	('04a594b7-9f61-4212-8b85-602a74438dd9', 'mike-brown', 'Mike Brown'),
	('9bb8274e-cd68-43ab-99f5-1b3052046eee', 'torben-ellert', 'Torben Ellert'),
	('ef674693-8486-43d4-bdc8-41a5e48d63c9', 'don-arceta', 'Don Arceta'),
	('d982f4e4-0955-4d2d-96ec-8b19deb37250', 'craig-owens', 'Craig Owens'),
	('7c25b625-e2a0-4531-b40e-7e9af52f9f17', 'leslie-benzies', 'Leslie Benzies'),
	('509c1d20-ff99-4481-93b0-c076192d6d4e', 'dan-houser', 'Dan Houser'),
	('ccdaa07a-2925-4de3-b958-d12f3f785e1a', 'aaron-garbut', 'Aaron Garbut'),
	('27bac530-f56c-4c5b-8e4e-c0fb3967ebb0', 'michael-unsworth', 'Michael Unsworth'),
	('55d39830-4edb-44e6-9dbd-fb5699d36a98', 'christian-cantamessa', 'Christian Cantamessa'),
	('c548161c-9cfd-4f6c-84c7-87fcd2dc55d2', 'steve-martin', 'Steve Martin'),
	('974049a2-acd8-4499-b7c4-1ef874edcd25', 'imran-sarwar', 'Imran Sarwar'),
	('a4fc4d46-29e8-4656-8d3e-5ca69fbad176', 'rob-nelson', 'Rob Nelson'),
	('0c15e46d-7f4e-449c-bc39-942363933d24', 'rupert-humphries', 'Rupert Humphries'),
	('7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'nate-fox', 'Nate Fox'),
	('ee14754a-e4d9-4719-bf3d-db2471bb3db1', 'brian-fleming', 'Brian Fleming'),
	('1cf0aec4-379d-4f3d-86f0-09be1ddb9abd', 'jaime-griesemer', 'Jaime Griesemer'),
	('2cd86b38-d81b-4f7c-9e1e-7ddc7cbe2a37', 'jason-connell', 'Jason Connell');


--
-- Data for Name: publishers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.publishers VALUES
	('306d246e-9f57-4ec1-b351-89f914747427', 'interplay', 'Interplay', NULL),
	('c203bf6c-b304-48ea-a630-5d8a6411d9bd', 'lucasarts', 'LucasArts', NULL),
	('8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', 'microsoft', 'Microsoft', NULL),
	('aaa883af-916b-466e-9316-d44fa452e35b', 'ea', 'EA', NULL),
	('c55be7dc-b1ac-43ae-acee-57879fabd99e', 'xbox-game-studios', 'Xbox Game Studios', NULL),
	('78e28d07-d2ea-4990-954a-080bcb8f1211', 'sony-interactive-entertainment', 'Sony Interactive Entertainment', NULL),
	('6e08c437-7329-41a8-9591-3d1ed2c1df1e', 'microsoft-game-studios', 'Microsoft Game Studios', NULL),
	('8303d36b-3952-4ce0-8358-197fa25fb1fe', 'activision', 'Activision', NULL),
	('7584d24e-14d6-4de0-a903-1086629151f0', 'bungie', 'Bungie', NULL),
	('a1558113-33ef-4750-b91a-11ee5f9d1e0b', 'microsoft-via-activision-blizzard', 'Microsoft via Activision Blizzard', NULL),
	('16daf8c2-1580-47a7-a799-efca22d0f299', 'sony-computer-entertainment', 'Sony Computer Entertainment', NULL),
	('34addf38-eb25-47e2-a75c-bffce4fd77aa', 'electronic-arts-ea-partners', 'Electronic Arts (EA Partners)', NULL),
	('a93fbcdd-352d-4a61-8313-d80a07bd8880', 'microsoft-studios', 'Microsoft Studios', NULL),
	('3ba9eaa9-d71a-4d41-8033-25c53c6d8d71', 'microsoft-xbox-game-studios', 'Microsoft / Xbox Game Studios', NULL),
	('f04ff79d-89dc-40f8-b4b6-05dccc3ce0f0', 'take-two-interactive', 'Take-Two Interactive', NULL),
	('1474babd-f56a-43f7-b92c-0c9663d0ae63', 'rockstar-games-take-two-interactive', 'Rockstar Games (Take-Two Interactive)', NULL);


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.roles VALUES
	('f605be78-4e7a-407f-9301-dc6302e720a2', 'f39b2f2c-bf6b-4b62-af52-85deec3c5e18', 'fcd07835-ae9d-460f-82a3-46e82132f7df', NULL, 'Co-founder', '1995-01-01', '2012-01-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('d5b06f9a-85ef-41f1-9fe7-33811f4a8ee0', 'b6bd8e6e-cac7-470f-bd96-17cd16d44b9e', 'fcd07835-ae9d-460f-82a3-46e82132f7df', NULL, 'Co-founder', '1995-01-01', '2012-01-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('8db718c0-aae2-4808-8085-6558eeb1e671', '65229897-8b71-4326-907c-e328cebad73d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '98966785-a949-4383-b3b6-2f781c7b8e70', 'Lead designer', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('446fa955-33ee-497a-8c62-bfe7fbe43c3e', '65229897-8b71-4326-907c-e328cebad73d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', 'Lead designer', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('19119b89-95d2-4450-8d79-ed0b02ea8169', '65229897-8b71-4326-907c-e328cebad73d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', NULL, 'Lead designer', NULL, '2018-01-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('04838c5f-98e7-4f7e-afaa-4198b09c7a40', '0202de2e-9079-4cb0-a4b8-2798c2d5b97d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'a9120f7b-060a-466a-b02a-1f8013628a76', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('3ba544a3-20e3-4079-b5d7-6312a9b9e9a8', '0202de2e-9079-4cb0-a4b8-2798c2d5b97d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('cb4ed9aa-b1ce-453d-86be-3c57ff6722d6', '0202de2e-9079-4cb0-a4b8-2798c2d5b97d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '8fea6c0d-c340-438a-919b-7f11cb6491b1', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('7101429c-2d7f-40c3-8ade-befb2cb2d953', '0202de2e-9079-4cb0-a4b8-2798c2d5b97d', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('b23a87b8-6fb5-48d4-85e6-73da763fcdfc', 'dd5d5df1-3ade-44ee-adbf-1fa42aa69a0f', 'fcd07835-ae9d-460f-82a3-46e82132f7df', NULL, 'Lead writer', NULL, '2012-01-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('6b08ab06-dd9a-4381-96c5-14bb70118a07', '80ff10cd-6a9e-4a9b-a0e2-93a7081ce0e5', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', 'Lead designer', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('e47b49df-3231-43be-9ed6-8bfbeb836d0f', '3eb7cdfc-0d29-4981-aa63-9039a68d66c5', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '9be43adb-fd71-4739-8d4a-acefa03326a6', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('d656d1f8-070c-4370-94b4-2d93abff5961', 'dc0632e9-bbe0-4d0d-93cd-7ff5159e2ca9', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', 'Franchise lead', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('2dd46f12-fb50-428e-939f-fdd75ba21a92', 'dc0632e9-bbe0-4d0d-93cd-7ff5159e2ca9', 'fcd07835-ae9d-460f-82a3-46e82132f7df', NULL, 'Franchise lead', NULL, '2016-01-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('cd340d12-8676-4f7a-a7ca-6b1f3c439aaf', 'ee6ac62e-1d3e-4868-beac-51acf8f0c8ee', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '80eb5261-ecb3-467d-9463-a36e227df3d1', 'Creative director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('a1e778ed-a59b-4a68-b771-318bc396df9f', 'ee6ac62e-1d3e-4868-beac-51acf8f0c8ee', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', 'Creative director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('71f5385e-66e1-4293-936f-4a087f4e5dd7', 'ee6ac62e-1d3e-4868-beac-51acf8f0c8ee', 'fcd07835-ae9d-460f-82a3-46e82132f7df', NULL, 'Creative director', NULL, '2017-01-01', '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('91003617-3d42-427b-9ef3-e343c603f96f', 'ece19393-1ba2-499d-ade0-f2a15e3b2a0c', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', 'Creative director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('9e576d40-d6bb-452a-ba73-bd33004ce8dc', '501566f3-6f84-4ab7-a3b9-48291bf721ea', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '0481de06-d544-4eea-90e4-13c8eec77e4e', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('eef609e7-796b-4287-aa73-524b840691bf', '972facee-b453-491d-a4b9-2c078fa07a7b', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '5dcc1411-220a-4639-8afa-d8ece849f930', 'Director', NULL, NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('7c92a328-5a70-4d57-be9f-43d6a24bacbf', '818e1f49-3bc1-4834-9944-f34797087ff7', '2fe5cd26-6e6d-42fe-9157-903417faff45', NULL, 'Studio head', '2014-01-01', '2020-02-01', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('dd4b1d1d-1589-4f6b-a6c3-515b8b004b3d', '818e1f49-3bc1-4834-9944-f34797087ff7', '2fe5cd26-6e6d-42fe-9157-903417faff45', '4b61b788-9671-40ac-8989-770a045e5695', 'Studio head', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('c676b43b-ef29-4ca6-bd3a-3771b54d187a', '818e1f49-3bc1-4834-9944-f34797087ff7', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'b8abc55b-357f-499f-9aea-0e5bc17fd343', 'Studio head', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('6872dff1-d743-44c2-a08e-9ac377f7d502', '818e1f49-3bc1-4834-9944-f34797087ff7', '2fe5cd26-6e6d-42fe-9157-903417faff45', '873f30db-91ad-44ac-a2da-250067c5be58', 'Studio head', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('6ba6cc1b-9683-4565-96f4-50d759c8e5fc', '818e1f49-3bc1-4834-9944-f34797087ff7', '8aac8d3a-a521-498f-b625-6b4d05741955', 'bb2a0600-05ad-45aa-80b5-fccae3c64aa4', 'Producer', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('fedc6e55-900c-43c5-ad21-93cd9ee485c2', '818e1f49-3bc1-4834-9944-f34797087ff7', '8aac8d3a-a521-498f-b625-6b4d05741955', 'c9db5d0a-4d32-42df-9605-6c8938887611', 'Producer', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('efc71439-36a0-4411-8930-01f0a4832287', '818e1f49-3bc1-4834-9944-f34797087ff7', '8aac8d3a-a521-498f-b625-6b4d05741955', '87c1bab3-def0-4c38-a898-b83993b634ab', 'Producer', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('ab264d82-b558-4479-beec-89dc6b647149', '451e12bd-c601-48ba-a073-461936063545', '2fe5cd26-6e6d-42fe-9157-903417faff45', NULL, 'Studio head', '2020-02-01', NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('3efe2bea-d8b4-480d-9d30-5c1ee2306a68', '451e12bd-c601-48ba-a073-461936063545', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', 'Studio head', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('9d8b645f-415b-455c-b117-057e0bcf2f22', '451e12bd-c601-48ba-a073-461936063545', '2fe5cd26-6e6d-42fe-9157-903417faff45', 'b64e2c94-09df-4270-8f06-17dcb9300641', 'Studio head', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('be8649bb-9c7d-4400-9394-65ba5035aef3', '24d0773d-3fab-4da2-9e06-94b6f1fba8ac', '8aac8d3a-a521-498f-b625-6b4d05741955', 'bb2a0600-05ad-45aa-80b5-fccae3c64aa4', 'Creator', NULL, NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('44aaa6d4-4367-44e2-9450-5f358beb1907', 'd8bb2d87-c629-459d-bf63-3ddbf48e0d76', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', 'story writer', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('3088ddd1-0d0e-4f38-be22-3dafc36e0401', 'd8bb2d87-c629-459d-bf63-3ddbf48e0d76', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '9e63a996-7346-4494-acd2-aee4058410b3', 'director/writer', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('51822609-a568-40c4-b9f5-fc1c30d862ae', '8d6b78ce-8b89-4053-bc97-ced14b4b70d1', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'b4d45472-b20c-4db9-86b7-1b503a407529', 'creative director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('f3e45fd3-6f35-4b3c-b98c-0ac743407b24', '5d3076d0-f864-4a61-bcb0-a2290e4e4f35', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '4adf1769-ba19-4054-b2fb-d8aeb252af6b', 'project lead', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('27f8cc51-4330-4334-a5a8-ee7ae891d9f5', '942c923c-e7ad-4107-a72b-e063ff422d74', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', 'game director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('a0eecadd-28a9-45e5-8f73-c72718a3f007', '7ac2fbae-0b76-4dbf-9232-46ed5b02161e', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', 'project lead', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('305a0155-da2c-4a62-9284-81639c01092c', '38b806ac-3b5c-41cd-bdb4-0df71a315c37', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '045df4f7-2428-4ad8-8dfa-9d220cfd70e6', 'director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('da7e09da-6ad7-47dd-9647-e2582012737c', '1558ee12-2090-4fe1-b128-cbf938c7cb9b', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', 'director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('2fae34b2-124a-4a09-8a3d-9d48a48d9482', '1558ee12-2090-4fe1-b128-cbf938c7cb9b', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'a5d23888-23d5-4492-991e-fb45fca728f5', 'director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('a4808f78-7e59-4494-9214-81ce38591086', '1558ee12-2090-4fe1-b128-cbf938c7cb9b', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '06d75d3f-290f-4620-abbd-950ebd045291', 'directors', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('a117d1cc-42c9-4353-8c38-03fe2d4aefdf', 'fd9b5e43-3a68-4ecf-8369-331ddff5e211', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '06d75d3f-290f-4620-abbd-950ebd045291', 'directors', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('d3cfdd83-581b-4e92-a159-e61c02f9d00e', 'bd9e90c2-368b-4d29-8208-89c51c6417bb', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '06d75d3f-290f-4620-abbd-950ebd045291', 'directors', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('5cad9ff0-0388-48ce-a260-bc24687f09e8', 'fd9b5e43-3a68-4ecf-8369-331ddff5e211', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '20493ca8-1849-4979-bacb-d5fb81b511a9', 'director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('3b860ef3-fa83-4b43-ab7f-6e3a389a4ee8', '1826ecec-7a5d-4b0e-a952-470b7f559fff', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '5141faf9-f68c-45c7-9d65-6442c68b137e', 'game director', NULL, NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('d32be891-4d6d-4b81-838e-89986919bcf6', 'adcab706-74af-4fbb-a949-ae8e2a7a48c4', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', 'director', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('8fd12db4-f465-4037-ba96-11c8f95c9916', 'adcab706-74af-4fbb-a949-ae8e2a7a48c4', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '43c3f98d-3c41-4483-9def-18946ea71239', 'director', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('ce842c0b-8823-4e26-b98c-535eecf5f31c', '60284ba7-c83c-4d26-b72e-72dddb082892', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '1a11e9a4-6839-4cd0-b405-0880813ec897', 'directors, Sledgehammer', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('54507f16-0f4e-4dd8-839f-e8dda9bb817a', 'ba04b2c8-1ecb-4d10-9e41-6305d7f5e1d8', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '1a11e9a4-6839-4cd0-b405-0880813ec897', 'directors, Sledgehammer', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('c12e8a5a-9a00-46be-a7a7-ecdaefee534f', '95f6ffe3-4619-474e-92dc-e7385b5bfe3c', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '1d514963-17af-4915-a3b2-3533929319ea', 'writer', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('7517c29d-c6d8-4f6a-b909-96a3983181e4', '038d69ba-0f8e-42a0-83dc-4e42353b5041', '3688634e-2946-4c08-8cd7-53b72cf2fd74', 'e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', 'director', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('4ce47718-8b93-4751-9bf6-be5b2aa64cac', '723ff351-e857-492c-a6c1-49f18006126d', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', 'campaign directors', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('6144daf4-4e75-4562-baca-7fa46abf311f', '63ddf178-8203-4ee9-a48a-61b81cc00579', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', 'campaign directors', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('52f4cefd-121c-4b83-a605-e8834294ae2a', '726aba32-e9da-46c6-96d1-41b1d1f0404e', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '9f3f7c62-f713-4118-9332-29de83ab7f3b', 'co-studio heads', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('9130b02b-4a2e-40e1-9c89-1e748b3dd1b8', '44a457c7-ff37-48ff-9496-71a50e832e2c', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '9f3f7c62-f713-4118-9332-29de83ab7f3b', 'co-studio heads', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('50852619-c3e0-439c-94f1-374000cc4e20', 'e018d3f2-ff2a-4ce8-9f84-c8d99abeb704', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '9f3f7c62-f713-4118-9332-29de83ab7f3b', 'narrative director', NULL, NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('3cb8f39d-d487-4f63-81ba-54fd0aab73ef', 'e3241532-2682-4b31-ae6b-d53058e3e1a2', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '77deb70d-23ac-4cff-a0e0-793828dd829d', 'director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('39a1a7ad-2d47-4a66-95c4-484bceeb40d1', 'd63e1c54-d99e-467f-a44d-7472d061651d', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', 'director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('bd53d028-9007-4fab-8940-ca8f9b10d80a', 'e3241532-2682-4b31-ae6b-d53058e3e1a2', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '96227f59-f8c1-46e4-8316-686dba48d84e', 'director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('9e8c96f5-0643-4590-b764-46aa8db3167a', 'd1ca82b4-5b2f-49a0-8b08-c1d0c1042786', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '1791d13e-fc52-4de7-90dc-971684ccf13a', 'director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('fb8b5de2-76e6-494d-8a5f-10c640918124', 'd63e1c54-d99e-467f-a44d-7472d061651d', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '80206d75-4905-4c38-a132-d29c3ab6128e', 'director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('c9069072-98ea-4787-b0b0-607403ecb200', '1354d57f-cd19-4a86-8c64-b4765770e1ba', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '26c0cac3-2572-449a-8964-e8e7b50cba66', 'creative directors', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('b65b36d9-9b8e-4173-b9b6-694b80af963a', 'd1ca82b4-5b2f-49a0-8b08-c1d0c1042786', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '26c0cac3-2572-449a-8964-e8e7b50cba66', 'creative directors', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('0d1d7344-6ae7-4c42-b410-2ab69e2a8958', '513b3c2e-cd95-4c8f-a876-ba79a3bc2415', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'd14a4c67-556c-40b1-8fec-6758db327529', 'directors', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('95227663-3863-4079-a31d-94452fa94757', '371f8fff-d5dc-4716-a9d9-dfae7208b64b', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'd14a4c67-556c-40b1-8fec-6758db327529', 'directors', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('55ad339e-34c1-48b7-ad4d-c8f891889488', 'd63e1c54-d99e-467f-a44d-7472d061651d', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'd14a4c67-556c-40b1-8fec-6758db327529', 'directors', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('c7064533-5b9f-4926-b504-9964cfb3fe48', '16391484-d1b9-4675-a4c1-d956ef141d3a', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'd6e23995-054e-44e1-af5f-3609d9c54352', 'creative director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('692935c1-0b05-405b-baf0-4a9821a26498', '7c09a370-2350-4231-8829-c2043df231db', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', 'director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('e87d96ad-2df3-4451-b688-b58049bb2e91', '88570372-a027-487e-92f1-21cd69c97a04', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', 'game director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('7b365136-a974-4b36-b789-d112d0ef6b91', 'c0e5ce64-52f5-402a-92d3-e04cdecda9da', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', 'game director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('36795947-3278-4b6c-a99b-199b32592f55', '3bbf1fef-6e7a-4b00-b231-4c2bb142d690', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', 'game director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('e81ad434-3a43-4c07-8438-320c4d11c389', '3f6006a4-4afc-46f1-866e-93f1776d12af', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', 'game director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('f7d10d4c-c6a3-4786-8be8-fe5a52262100', '88570372-a027-487e-92f1-21cd69c97a04', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '08856597-8458-441c-b363-f966e2eec895', 'game director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('67c5c53f-dc8d-461a-b73c-ad7eee70be62', 'c0e5ce64-52f5-402a-92d3-e04cdecda9da', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '08856597-8458-441c-b363-f966e2eec895', 'game director', NULL, NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('ab9855c2-1893-4ee9-bf90-5205d349bd3a', '52eab4a4-a838-483b-b71d-f7dcdaa17a9e', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', 'director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('9b587a1f-9093-49ae-aaee-b982e6277c30', 'd2c5f85c-e62f-45d6-ae3c-43df31306ef9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', 'creative/design director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('54a5fb23-dc5b-40f0-a001-304ba2b8234c', 'd2c5f85c-e62f-45d6-ae3c-43df31306ef9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'e2572bc1-052c-4121-b2ba-70c23bd576f5', 'creative director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('71c754e4-85e2-4177-9323-adc5c40ce319', 'd2c5f85c-e62f-45d6-ae3c-43df31306ef9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', 'director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('a897f195-8df7-4542-9625-44debd417dec', 'd2c5f85c-e62f-45d6-ae3c-43df31306ef9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', 'b75faae0-9d9c-48f7-b198-93d298297b13', 'director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('8eb1565a-5db5-43a1-8a80-6d9fed2fcf7b', '04a594b7-9f61-4212-8b85-602a74438dd9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '78395fec-848b-44e1-a143-a3987a5ac775', 'director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('6efd1c97-1500-423f-a66d-7f256f71c41b', '9bb8274e-cd68-43ab-99f5-1b3052046eee', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '57707db5-197f-46a7-80d4-b5b2375158a9', 'design director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('ff24c75a-cc17-4f44-b655-7df1c4a691fb', 'ef674693-8486-43d4-bdc8-41a5e48d63c9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '57707db5-197f-46a7-80d4-b5b2375158a9', 'art director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('3ab4984d-e4f5-4010-b1b8-6055ed80d435', 'd2c5f85c-e62f-45d6-ae3c-43df31306ef9', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '2c2f6d59-b112-4cc0-a56b-9674f26a4ffa', 'game director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('62ec9de7-b32a-4d9e-a669-089f64b1bd57', 'd982f4e4-0955-4d2d-96ec-8b19deb37250', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '2c2f6d59-b112-4cc0-a56b-9674f26a4ffa', 'narrative director', NULL, NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('ad880059-f4de-4cc2-8a95-9701791bf9e9', '7c25b625-e2a0-4531-b40e-7e9af52f9f17', '74796b39-652b-4365-9f0f-e4cc3052e37b', '714133c0-6bec-4283-89c6-7400984cfd04', 'producer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('c289eafe-8500-4325-a2d5-f00ba77f7bfe', '509c1d20-ff99-4481-93b0-c076192d6d4e', '74796b39-652b-4365-9f0f-e4cc3052e37b', '714133c0-6bec-4283-89c6-7400984cfd04', 'writer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('5c70dff4-27bd-413b-8d14-db5dc9842976', 'ccdaa07a-2925-4de3-b958-d12f3f785e1a', '74796b39-652b-4365-9f0f-e4cc3052e37b', '714133c0-6bec-4283-89c6-7400984cfd04', 'art director', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('937921b7-2465-4de0-8ff4-7af60b6c9c98', '509c1d20-ff99-4481-93b0-c076192d6d4e', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', 'writers', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('37f1b78c-3c12-4e19-8711-6a81ff84c3a3', '27bac530-f56c-4c5b-8e4e-c0fb3967ebb0', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', 'writers', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('23ceb753-7a59-4ede-9091-ef4749a3959e', '55d39830-4edb-44e6-9dbd-fb5699d36a98', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', 'writers', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('993a31e2-7ecc-4e07-82bc-c2a918236fe8', 'c548161c-9cfd-4f6c-84c7-87fcd2dc55d2', '74796b39-652b-4365-9f0f-e4cc3052e37b', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', 'producer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('42fb9bb3-06e4-4b76-9919-39c64e80bb59', '509c1d20-ff99-4481-93b0-c076192d6d4e', '74796b39-652b-4365-9f0f-e4cc3052e37b', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', 'writer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('0d7020c1-6119-405f-90fe-a969336b824b', '7c25b625-e2a0-4531-b40e-7e9af52f9f17', '74796b39-652b-4365-9f0f-e4cc3052e37b', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'producer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('278246e5-3281-48e0-875e-3f3bd2247011', '509c1d20-ff99-4481-93b0-c076192d6d4e', '74796b39-652b-4365-9f0f-e4cc3052e37b', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'writer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('24425257-d518-4ad2-8029-85088040d56b', 'ccdaa07a-2925-4de3-b958-d12f3f785e1a', '74796b39-652b-4365-9f0f-e4cc3052e37b', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'art director', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('18fc3897-c1ff-4cff-82f6-750df6b088ed', '974049a2-acd8-4499-b7c4-1ef874edcd25', '74796b39-652b-4365-9f0f-e4cc3052e37b', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', 'designer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('a4847562-73fe-47d2-95c9-630a3a883368', '7c25b625-e2a0-4531-b40e-7e9af52f9f17', '74796b39-652b-4365-9f0f-e4cc3052e37b', '43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', 'producer, per his credits on GTA V/Online', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('238f327f-85c7-4c6d-bc78-2e9df45754d4', '509c1d20-ff99-4481-93b0-c076192d6d4e', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f16304da-9329-4d45-914f-e66740c28b5d', 'VP Creative, writer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('889c116d-7006-4686-936e-c702b9b4f78d', 'a4fc4d46-29e8-4656-8d3e-5ca69fbad176', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f16304da-9329-4d45-914f-e66740c28b5d', 'producer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('522a969e-1266-463c-875e-b66b6fea5299', 'ccdaa07a-2925-4de3-b958-d12f3f785e1a', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f16304da-9329-4d45-914f-e66740c28b5d', 'art', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('e7f5a51d-5c70-4ef3-aa12-9e50e457c611', 'a4fc4d46-29e8-4656-8d3e-5ca69fbad176', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f4c2e781-cd59-479e-85ef-3bbe4dcbfd0d', 'producer, Rockstar North co-studio head', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('2bae9223-2c85-4a77-a1b7-951a71f8be7d', '0c15e46d-7f4e-449c-bc39-942363933d24', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f4c2e781-cd59-479e-85ef-3bbe4dcbfd0d', 'SVP narrative, writer', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('8a09c426-3aa8-431c-8573-2e7c1523d614', 'ccdaa07a-2925-4de3-b958-d12f3f785e1a', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f4c2e781-cd59-479e-85ef-3bbe4dcbfd0d', 'art', NULL, NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('27564a33-5292-47ca-9637-02cff5ff17f7', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', 'lead designer/writer', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('50c3da74-73e3-44f7-8afa-151cf1781756', 'ee14754a-e4d9-4719-bf3d-db2471bb3db1', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', 'producer', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('ca0b1821-7c38-4c96-9aad-3a831f863890', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'd0263f68-88b5-4485-9deb-03eaa585191a', 'designer/writer', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('8e1a3210-8b3b-4ffa-9c8b-244b008857c6', 'ee14754a-e4d9-4719-bf3d-db2471bb3db1', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'd0263f68-88b5-4485-9deb-03eaa585191a', 'producer', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('6bfa3d97-dddb-48fb-b2a3-58b4db8c0c9c', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'b1083685-8fe7-410f-8c43-989bb1522db8', 'director', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('41239513-7343-4765-b4de-046705ff739f', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '56cd1b70-8056-4728-8d96-1d9b57fa9ca3', 'director', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('38810045-5895-45f1-8e27-03f2668999fa', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', 'director', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('de69f43c-ebf6-415d-8e20-8c0669ed86d1', '1cf0aec4-379d-4f3d-86f0-09be1ddb9abd', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', 'lead designer', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('4f1aea7d-2a81-450f-b8c8-4cb08f62069a', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'game director', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('86443464-728c-4b97-868c-e9291d4ad840', '2cd86b38-d81b-4f7c-9e1e-7ddc7cbe2a37', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '932dfcda-b821-47e3-adb0-d2fc5244adee', 'creative/art director', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('b070e26e-6290-4ce8-bb69-834a01b7bb81', '2cd86b38-d81b-4f7c-9e1e-7ddc7cbe2a37', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '20f363e5-1f8f-4944-ac78-928a997bcd89', 'co-creative directors', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('02ffe77b-f7a8-449c-813d-9cbee2f18414', '7f9fe320-40c6-48b0-8d73-a8fcec64093f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '20f363e5-1f8f-4944-ac78-928a997bcd89', 'co-creative directors', NULL, NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693');


--
-- Data for Name: score_snapshots; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.score_snapshots VALUES
	('a5661b7c-18f7-49d1-bbaa-70798e8468a9', '98966785-a949-4383-b3b6-2f781c7b8e70', '2026-10-21 19:00:00-05', 'launch', 11, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. First game from a studio founded by doctors; no prior RPG credits. Licensed D&D rules kept it anchored to what the audience knew.', true, 'case-file-draft'),
	('3273eaf7-8bf7-45cd-abd8-8eb1f883d8fd', '98966785-a949-4383-b3b6-2f781c7b8e70', '2026-10-21 19:00:01-05', 'lock', 11, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', '2026-10-21 19:00:00-05', 'launch', 3, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. Same team, same engine, clear mandate: more of what worked.', true, 'case-file-draft'),
	('c368fc58-15c4-4680-93fe-a7aa77b4ff3c', '3c2bc63f-4ea0-45ad-a87f-13b26522cbf7', '2026-10-21 19:00:01-05', 'lock', 3, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('8e643a4c-5393-4201-98a8-d02fd8837744', 'a9120f7b-060a-466a-b02a-1f8013628a76', '2026-10-21 19:00:00-05', 'launch', 12, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. Set 4,000 years before the films, giving the team freedom without breaking canon. Core Baldur''s Gate team moved over intact.', true, 'case-file-draft'),
	('62a824b4-37ee-4a25-90de-b0e353ed177f', 'a9120f7b-060a-466a-b02a-1f8013628a76', '2026-10-21 19:00:01-05', 'lock', 12, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('1cd66c48-b4c3-4818-8aee-5d607700f125', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', '2026-10-21 19:00:00-05', 'launch', 14, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. New IP and real-time combat the team hadn''t shipped before. Xbox exclusive at launch limited the audience.', true, 'case-file-draft'),
	('bb14e62a-2692-4683-95eb-5eea59e0efdf', 'ee3cab0a-47be-43d8-9c82-54a7d70d19bf', '2026-10-21 19:00:01-05', 'lock', 14, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('b7055539-da2f-4714-a46d-b16b9e90346b', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', '2026-10-21 19:00:00-05', 'launch', 15, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. New IP with technical problems (elevators, texture pop-in). Founders and lead writers all in place.', true, 'case-file-draft'),
	('f7f019eb-5b88-4f70-8975-21dc2c6c7bba', 'f7c01f6e-87a6-4e34-a2f2-cba045e332c3', '2026-10-21 19:00:01-05', 'lock', 15, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('d7f6209b-9765-478f-977f-8f2ee992d112', '9be43adb-fd71-4739-8d4a-acefa03326a6', '2026-10-21 19:00:00-05', 'launch', 17, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. Five-plus years of development and engine trouble. Built by the Baldur''s Gate veterans as its spiritual successor.', true, 'case-file-draft'),
	('1260e7d9-ba29-4300-ae81-a9260b04963a', '9be43adb-fd71-4739-8d4a-acefa03326a6', '2026-10-21 19:00:01-05', 'lock', 17, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('aa2f1f1b-1621-4686-a35f-63e3f9629732', '8fea6c0d-c340-438a-919b-7f11cb6491b1', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. Shifted toward shooter combat, but the same leads stayed and the story focus held.', true, 'case-file-draft'),
	('f71a0275-c413-4eda-919f-88b53eed50f6', '8fea6c0d-c340-438a-919b-7f11cb6491b1', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('b4d475a5-6c75-4699-b968-b9b96741791b', '80eb5261-ecb3-467d-9463-a36e227df3d1', '2026-10-21 19:00:00-05', 'launch', 49, NULL, NULL, 'Mixed', 'Official prediction. Weight version case-file-draft. Built in roughly 16 months to hit an EA date. Reused dungeons, a single city, new art style and combat. Lead writer''s public reply to a fan complaint about romances became a flashpoint.', true, 'case-file-draft'),
	('23e26ad7-a3a1-4f3d-a343-4dfbe120c633', '80eb5261-ecb3-467d-9463-a36e227df3d1', '2026-10-21 19:00:01-05', 'lock', 49, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', '2026-10-21 19:00:00-05', 'launch', 35, NULL, NULL, 'Solid', 'Official prediction. Weight version case-file-draft. Lead writer Drew Karpyshyn left before launch; the script leaked. Multiplayer and day-one DLC added under EA pressure. Studio initially defended the ending as artistic integrity.', true, 'case-file-draft'),
	('7c789b22-4d18-4027-8a65-20150f02bc9a', '99e0aa5f-dac3-453e-bad8-916b3f25a5bb', '2026-10-21 19:00:01-05', 'lock', 35, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', '2026-10-21 19:00:00-05', 'launch', 34, NULL, NULL, 'Solid', 'Official prediction. Weight version case-file-draft. Forced onto Frostbite, an engine built for shooters, across two console generations. Franchise leads Laidlaw and Gaider still in charge.', true, 'case-file-draft'),
	('ab631af4-7c38-4ecf-bf22-6bab0788c23b', 'f16469f2-07a1-4d03-92e2-a521f63c2af7', '2026-10-21 19:00:01-05', 'lock', 34, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('8d03da90-c723-42e8-9093-7e6fe5515e8b', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', '2026-10-21 19:00:00-05', 'launch', 61, NULL, NULL, 'Flop', 'Official prediction. Weight version case-file-draft. Handed to BioWare Montreal, which had never led a mainline game. Procedural-planet plan scrapped; most of the game built in about 18 months. Writing and animation widely mocked at launch.', true, 'case-file-draft'),
	('a66be980-b750-4a17-a546-9c26760c0090', '9aedffe9-9c03-4ae4-9fdb-b906a4689c74', '2026-10-21 19:00:01-05', 'lock', 61, NULL, NULL, 'Flop', 'Case-file outcome: Flop. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('462d9ed0-247c-461d-84b9-85786f8f8938', '0481de06-d544-4eea-90e4-13c8eec77e4e', '2026-10-21 19:00:00-05', 'launch', 58, NULL, NULL, 'Mixed', 'Official prediction. Weight version case-file-draft. EA live-service mandate for a story-RPG studio. Concept churn for years; largely assembled in its last 18 months. No one on the team had shipped a looter shooter.', true, 'case-file-draft'),
	('5afe3c44-dfe4-4c8e-ad06-f5797c2d01a2', '0481de06-d544-4eea-90e4-13c8eec77e4e', '2026-10-21 19:00:01-05', 'lock', 58, NULL, NULL, 'Flop', 'Case-file outcome: Flop. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('15710fd7-143b-40bb-afc0-4df63b194b18', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', '2026-10-21 19:00:01-05', 'lock', 26, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', '5dcc1411-220a-4639-8afa-d8ece849f930', '2026-10-21 19:00:00-05', 'launch', 82, NULL, NULL, 'Flop', 'Official prediction. Weight version case-file-draft. Laidlaw, Gaider, Darrah and most of the original team gone; original version scrapped in 2017. Turned into a live-service game, then turned back to single-player. Art style, action combat and companion writing broke from the series; therapy-style dialogue was a common complaint. Review-code controversy and dismissal of critics before launch.', true, 'case-file-draft'),
	('b87be634-ef58-4d3a-b43c-1293ec50f18c', '5dcc1411-220a-4639-8afa-d8ece849f930', '2026-10-21 19:00:01-05', 'lock', 82, NULL, NULL, 'Flop', 'Case-file outcome: Flop. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('1e6bcdf4-e45c-448a-b0f4-556cce2ed341', '4b61b788-9671-40ac-8989-770a045e5695', '2026-10-21 19:00:00-05', 'launch', 16, NULL, NULL, 'Hit', 'Official prediction. Weight version case-file-draft. Remaster of the 2006 original, used to train a new studio on Gears. Fergusson, the trilogy''s producer, ran the studio.', true, 'case-file-draft'),
	('f187e64c-4a9d-4ec5-85c7-d626f9da4317', '4b61b788-9671-40ac-8989-770a045e5695', '2026-10-21 19:00:01-05', 'lock', 16, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'b8abc55b-357f-499f-9aea-0e5bc17fd343', '2026-10-21 19:00:00-05', 'launch', 29, NULL, NULL, 'Solid', 'Official prediction. Weight version case-file-draft. First new Gears from a new team; Bleszinski and most of Epic''s Gears team were gone. New cast (JD, Kait, Del) with Marcus as support. Critics called it a safe, well-made return.', true, 'case-file-draft'),
	('2e0b9c85-da2d-4d06-8cf7-d8f1c0b74279', 'b8abc55b-357f-499f-9aea-0e5bc17fd343', '2026-10-21 19:00:01-05', 'lock', 29, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('ff23ad5a-6e68-4016-abf2-3533e91be2a4', '873f30db-91ad-44ac-a2da-250067c5be58', '2026-10-21 19:00:00-05', 'launch', 39, NULL, NULL, 'Solid', 'Official prediction. Weight version case-file-draft. Dropped "of War" from the title and made Kait the lead. Removed all smoking from the series after a partnership with an anti-tobacco group. Open hub areas, day-one Game Pass, multiplayer microtransactions.', true, 'case-file-draft'),
	('4a18ab00-1bc8-4170-9902-0c3537007a11', '873f30db-91ad-44ac-a2da-250067c5be58', '2026-10-21 19:00:01-05', 'lock', 39, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('83d1e048-f531-4aee-ac45-63ac17f07ed2', '2cccb36f-621b-4d44-a2d0-00bd7a492c5e', '2026-10-21 19:00:00-05', 'launch', 34, NULL, NULL, 'Solid', 'Official prediction. Weight version case-file-draft. Genre switch to turn-based tactics, built largely by Splash Damage. Fergusson left two months before launch.', true, 'case-file-draft'),
	('f65f78c5-6f43-4e7d-af34-2cedd410f32b', '2cccb36f-621b-4d44-a2d0-00bd7a492c5e', '2026-10-21 19:00:01-05', 'lock', 34, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('83fa91af-cd46-46b7-bdaf-832f9ecca770', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', '2026-10-21 19:00:00-05', 'launch', 35, NULL, NULL, 'Solid', 'Official prediction. Weight version case-file-draft. Second remaster of the same 2006 game, outsourced to two support studios. First Gears on PlayStation, part of Xbox''s multiplatform push.', true, 'case-file-draft'),
	('65c6fb32-e7e0-4793-938c-43fdfaeb738c', 'f0758d39-27e7-4426-bf5f-ada2d556a06b', '2026-10-21 19:00:01-05', 'lock', 35, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'case-file-draft'),
	('538af8b1-a742-4077-87d7-57d8705d899f', 'b64e2c94-09df-4270-8f06-17dcb9300641', '2026-10-21 19:00:00-05', 'launch', 43, NULL, NULL, 'Mixed', 'Official prediction. Weight version case-file-draft. Prequel with young Marcus and Dom, a return to the original''s horror tone. Co-developed with People Can Fly, which made Judgment (79). Story director laid off the week the game went gold amid Xbox''s "Reset" cuts.', true, 'case-file-draft'),
	('674f639f-0c6e-4caf-a966-5840271ba210', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', '2026-10-21 19:00:00-05', 'launch', 15, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Co-founder Jason Jones was on sabbatical after Halo 2 and the team initially lacked creative direction (Wikipedia) Story drafted by committee after Joseph Staten stepped away for a period; Martin O''Donnell objected to dropped plot threads Third mainline Halo from the same studio on the same platform Public multiplayer beta drew 800,000+ players four months before launch', true, 'v1'),
	('ac261daa-0856-4317-bc5b-a6f1f077ca3f', '5d2c0591-379f-4d0d-a69a-bc2c211a1592', '2026-10-21 19:00:01-05', 'lock', 15, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('3b47096a-ebd2-410b-9ea5-6138535ef728', '9e63a996-7346-4494-acd2-aee4058410b3', '2026-10-21 19:00:00-05', 'launch', 23, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Conceived as a downloadable expansion (''Halo 3: Recon''), grew into a standalone game in ~14 months of production Microsoft''s decision to sell it at full $60 price was not public until E3 2009 and drew value criticism No Master Chief; noir, slower-paced tone departed from the series formula', true, 'v1'),
	('7ea36a72-b056-4920-a99c-ef7cc495f6e6', '9e63a996-7346-4494-acd2-aee4058410b3', '2026-10-21 19:00:01-05', 'lock', 23, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('d6d0c90c-c556-4c75-a43e-9bc816342403', 'b4d45472-b20c-4db9-86b7-1b503a407529', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Dedicated team led by Marcus Lehto and Christian Allen, formed after Halo 3 Engine redesigned but genre and franchise unchanged Beta (May 2010) drew 2.7M+ players, over 3x Halo 3''s trial', true, 'v1'),
	('8bdd83aa-a235-4f07-bc3d-a7d45e0801ef', 'b4d45472-b20c-4db9-86b7-1b503a407529', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('a5ea6900-1f0a-4266-80ee-cfebf340cd78', '4adf1769-ba19-4054-b2fb-d8aeb252af6b', '2026-10-21 19:00:00-05', 'launch', 33, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Writer Joseph Staten''s exit was announced Sept 2013; composer Marty O''Donnell said he was fired without cause in April 2014, five months before launch Activision''s 10-year deal (contract leaked 2012) required a yearly release cadence; Kotick called it a $500M bet in May 2014 New IP and first shared-world loot shooter for a team known for Halo Beta drew 4.6M players, the biggest of the console generation (Activision)', true, 'v1'),
	('ff620608-126e-41dd-adce-3f8156d72bdc', '4adf1769-ba19-4054-b2fb-d8aeb252af6b', '2026-10-21 19:00:01-05', 'lock', 33, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('cbeb8651-a334-4552-a9ec-806ed20b1e47', 'a3ba49f5-46f9-47bc-96a5-2ba18eff9538', '2026-10-21 19:00:00-05', 'launch', 26, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Kotaku reported (Sept 2016) a major reboot in early 2016, with Luke Smith replacing the previous director ~16 months before launch Plan renegotiated with Activision: fewer DLC drops, Eververse microtransactions to fund content Direct sequel by the same team; pre-orders exceeded Destiny 1 (Activision)', true, 'v1'),
	('32979cd7-c906-4104-bfe7-fa692f69b454', '045df4f7-2428-4ad8-8dfa-9d220cfd70e6', '2026-10-21 19:00:00-05', 'launch', 23, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Built as a direct response to criticism of Destiny 2''s first year (Wikipedia) Preceding DLCs scored poorly (Curse of Osiris 57, Warmind 63 on Metacritic), souring sentiment Still under Activision''s publishing deal and release cadence', true, 'v1'),
	('54f728f7-e10a-4fb4-ac14-196e7dbfaa94', '045df4f7-2428-4ad8-8dfa-9d220cfd70e6', '2026-10-21 19:00:01-05', 'lock', 23, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('cacfc349-0f73-4859-8dee-ca4aabf5562b', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Delayed ~3 months (Nov 2021 to Feb 2022), citing COVID-19 and a crowded release window Self-published by Bungie; Sony acquisition announced three weeks before launch 1M+ pre-orders by Feb 2, 2022, on track to be the most pre-ordered Destiny 2 expansion (Bungie)', true, 'v1'),
	('73b07d41-17ae-4229-9431-87fa9229e438', '7dbe48cf-9638-4a8b-ac56-4a311d4b8682', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('58a5403f-8f7e-4c86-ab12-d926660624eb', 'a5d23888-23d5-4492-991e-fb45fca728f5', '2026-10-21 19:00:00-05', 'launch', 22, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Pushed from late 2022 to early 2023 by the Witch Queen delay First expansion after Sony''s acquisition closed; no reported Sony mandate Same director and team as the well-received Witch Queen', true, 'v1'),
	('96e51eb2-6fb5-477c-a0cf-9e1b41d77376', 'a5d23888-23d5-4492-991e-fb45fca728f5', '2026-10-21 19:00:01-05', 'lock', 22, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('b3c670b6-d5d6-4320-acaf-34d373d15d60', '06d75d3f-290f-4620-abbd-950ebd045291', '2026-10-21 19:00:00-05', 'launch', 29, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. ~100 layoffs in Oct 2023; Bloomberg reported the expansion slipped from Feb to June 2024 (confirmed Nov 2023) 2023 Destiny 2 revenue reportedly ~45% below projections; further cuts rumored before launch Finale of a 10-year saga by the established Destiny team Post-Lightfall sentiment was low heading into the reveal cycle', true, 'v1'),
	('f8cebd2e-6d8f-4384-9e37-bb922460eaee', '06d75d3f-290f-4620-abbd-950ebd045291', '2026-10-21 19:00:01-05', 'lock', 29, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('75dcab93-7f9d-443f-b905-86574625d982', '20493ca8-1849-4979-bacb-d5fb81b511a9', '2026-10-21 19:00:00-05', 'launch', 38, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Followed July 2024 cuts of 220 roles (including senior leadership) and 155 roles moved to SIE Bungie switched to two shorter expansions per year; built during the 2024-25 SAG-AFTRA strike Reset power to 10 and added Portal, Armor 3.0 and gear tiers, previewed as the biggest change since launch (PC Gamer) Steam player count fell ~90% within weeks of The Final Shape', true, 'v1'),
	('2f3501e7-2bb3-48bc-9ea8-dd10c61d2390', '20493ca8-1849-4979-bacb-d5fb81b511a9', '2026-10-21 19:00:01-05', 'lock', 38, NULL, NULL, 'Flop', 'Case-file outcome: Flop. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('6193b5c7-740c-41d4-8d7c-23eae24857d8', '5141faf9-f68c-45c7-9d65-6442c68b137e', '2026-10-21 19:00:00-05', 'launch', 51, NULL, NULL, 'Mixed', 'Official prediction. Weight version v1. Original director Chris Barrett removed (reported Mar 2024) and fired; CEO Pete Parsons left Aug 2025 Delayed to 2025 amid Oct 2023 layoffs, then indefinitely in June 2025 after an underwhelming alpha, with tone and visual overhaul May 2025 art-plagiarism confirmation; Sony said it would take more control of Bungie (Aug 2025) Bungie''s first extraction shooter; later tests drew more positive feedback, Server Slam peaked at 143K on Steam', true, 'v1'),
	('7edc53e6-352d-4d22-9685-63eb0881ca23', '5141faf9-f68c-45c7-9d65-6442c68b137e', '2026-10-21 19:00:01-05', 'lock', 51, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('831d97ca-e53e-4073-b383-74be080d01ce', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Founding leadership (West, Zampella) intact; ~100-person team over ~2 years (Wikipedia) Wikipedia reports Activision initially resisted leaving World War II as too risky, and a parallel new-IP prototype competed for staff Modern setting was a large tonal departure from the WWII series fans knew Pre-launch Xbox 360 multiplayer beta and PC demo; no notable negative reaction recorded', true, 'v1'),
	('47bad4c4-27a6-488a-9de3-79571b97ced0', '2ad5e928-74d4-474f-9e6d-e136b34bb86c', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('6c22d05c-abc8-49f7-9faf-b5a09b0126ae', '43c3f98d-3c41-4483-9def-18946ea71239', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Same leadership and team as COD4 ''No Russian'' footage leaked before release PC version dropped dedicated servers; a petition passed 150,000 signatures in ten days and Activision''s CEO defended the call as an ''easier multiplayer experience'' (Wikipedia) Direct sequel to COD4 in tone and setting', true, 'v1'),
	('25af8b0a-484d-465e-85a5-a009a46c04a1', '43c3f98d-3c41-4483-9def-18946ea71239', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('f8e9d785-98f6-4c0e-a02a-7632171d6f58', '1a11e9a4-6839-4cd0-b405-0880813ec897', '2026-10-21 19:00:00-05', 'launch', 39, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. West and Zampella fired March 2010; Game Informer counted at least 20 departures by April 2010, including multiple lead designers and animators who joined Respawn Activision brought in Sledgehammer and Raven mid-development; game revealed via a large leak (Kotaku, May 2011) Publisher-driven rebuild under a fixed annual date; Sledgehammer reportedly targeted a 95+ Metacritic Direct continuation of the MW trilogy, so little franchise drift', true, 'v1'),
	('f404c9b9-1ec0-4bd3-b033-b20aafbe685d', '1a11e9a4-6839-4cd0-b405-0880813ec897', '2026-10-21 19:00:01-05', 'lock', 39, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('f72eedb4-94fb-43e5-a762-902858228fae', '1d514963-17af-4915-a3b2-3533929319ea', '2026-10-21 19:00:00-05', 'launch', 32, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. First Infinity Ward game built entirely by the post-2010 team, with heavy support-studio involvement Six platforms across a console transition; ''new engine'' later clarified as an upgraded IW engine; Xbox One ran at 720p and PS4 needed a day-one patch for 1080p Activision told investors to expect lower sales than Black Ops II before launch New sub-series and characters (incl. dog Riley) instead of the Modern Warfare cast', true, 'v1'),
	('c4072b69-ce82-480b-8b0c-5b39e0199e6f', '1d514963-17af-4915-a3b2-3533929319ea', '2026-10-21 19:00:01-05', 'lock', 32, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('034e8810-cb90-4434-9324-07330aba00ad', 'e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', '2026-10-21 19:00:00-05', 'launch', 37, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. First game on Activision''s three-year cycle, giving more dev time (started 2014) Reveal trailer became the second-most-disliked YouTube video at the time (~3.96M dislikes) Space-combat sci-fi setting was far from the boots-on-the-ground identity; Activision''s CEO publicly acknowledged fans wanting ''boots-on-the-ground'' play Modern Warfare Remastered sold only in premium bundles, a publisher packaging call', true, 'v1'),
	('1b07cd66-f2cc-4655-a910-8cf4f5122f67', 'e0e6b6fe-975f-480b-b4c6-93e9b9f54e0c', '2026-10-21 19:00:01-05', 'lock', 37, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('e2f52ebd-cac1-4f44-b791-df464d072b7c', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', '2026-10-21 19:00:00-05', 'launch', 17, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Charlie Intel/Game Informer: ideas began before Infinite Warfare shipped; Minkoff called it ''the easiest development of my career'' New purpose-built engine was the main technical risk (MP1st) Back-to-roots reboot of Modern Warfare after the sci-fi detour Activision said the beta was the biggest in series history; minimap removal drew complaints', true, 'v1'),
	('43f33288-2c4f-4b69-92ec-03550381815b', '079dcf5c-b3cf-466d-805a-bea6ce35b1db', '2026-10-21 19:00:01-05', 'lock', 17, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('f77b9613-3536-4bdd-9303-0dabd6157137', 'b52f2217-8ccd-43db-afca-77a2e907c254', '2026-10-21 19:00:00-05', 'launch', 19, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Free-to-play battle royale was a new format for Infinity Ward and Raven Built on the 2019 Modern Warfare tech and team; launched shortly after MW2019 Surprise March 2020 launch left little pre-launch sentiment to judge', true, 'v1'),
	('3aa47f87-06ef-47d9-9245-d20af576b449', 'b52f2217-8ccd-43db-afca-77a2e907c254', '2026-10-21 19:00:01-05', 'lock', 19, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('389bf4b8-fb43-4de3-bcd0-76b31d737584', '26efeb82-5332-448b-a03a-ec4e07075d9a', '2026-10-21 19:00:00-05', 'launch', 27, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Campaign directors Taylor Kurosaki and Jacob Minkoff left Infinity Ward in May 2021 (PC Gamer) Shipped alongside Warzone 2.0 on a new engine shared by all CoD studios (GosuGamers) Infinity Ward publicly declined beta requests to restore minimap red dots; streamer TeeP said the studio ''doesn''t care'' (Gfinity)', true, 'v1'),
	('527de373-5e8c-468b-8c38-910ff23d186e', '26efeb82-5332-448b-a03a-ec4e07075d9a', '2026-10-21 19:00:01-05', 'lock', 27, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('f9709cca-c7e7-4fc3-aa1f-f08243df3868', '9f3f7c62-f713-4118-9332-29de83ab7f3b', '2026-10-21 19:00:00-05', 'launch', 26, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Lead team stable under co-heads Grigsby and O''Hara; 10 extra studios and a first Switch 2 port add coordination load Microsoft pulled CoD from day-one Game Pass (announced April 2026) after Black Ops 7''s weak year and Activision''s Dec 2025 ''no back-to-back'' reset North Korean invasion campaign pitched as ''ripped from the headlines'' drew criticism (Wikipedia) Beta Steam peak 115,145 then fell 65%+ amid mixed reviews; but #1 Steam top seller and early critic reviews averaging 84', true, 'v1'),
	('f7dd8951-8173-482a-980e-77f79129eae7', '77deb70d-23ac-4cff-a0e0-793828dd829d', '2026-10-21 19:00:00-05', 'launch', 26, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. PS3 launch title: new hardware and a date fixed to the console launch (Wikipedia) New gritty sci-fi shooter IP from a studio known for Spyro and Ratchet & Clank platformers No prior Insomniac first-person shooter shipped; first shown at E3 2005 as ''I-8''', true, 'v1'),
	('48e4a48c-5932-430d-ab1b-242cb11a5f76', '77deb70d-23ac-4cff-a0e0-793828dd829d', '2026-10-21 19:00:01-05', 'lock', 26, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', '2026-10-21 19:00:00-05', 'launch', 12, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. First Ratchet & Clank on new PS3 hardware, announced with a GDC 2006 tech demo Core series team and tone retained; studio''s home franchise No pre-launch turmoil reported', true, 'v1'),
	('ed8a6bd3-894d-4f19-8d84-b3a696c981ad', 'fe739b4b-3636-4e6b-bca9-27ffbc9b26d6', '2026-10-21 19:00:01-05', 'lock', 12, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('6e79b1ce-6e2f-40ac-a35e-de3d636d9979', '96227f59-f8c1-46e4-8316-686dba48d84e', '2026-10-21 19:00:00-05', 'launch', 15, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Same director and team as the first game Core mechanics changed before launch: regenerating health, two-weapon limit, weapon wheel removed (Wikipedia) Public multiplayer beta ran Oct 24-29, 2008', true, 'v1'),
	('f2798c44-97d1-419d-8c3c-3f3910a6bea4', '96227f59-f8c1-46e4-8316-686dba48d84e', '2026-10-21 19:00:01-05', 'lock', 15, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('bb17599b-5db2-4585-a304-293422075c1c', '64dd4cc9-c986-457f-a456-6adf4fd46c98', '2026-10-21 19:00:00-05', 'launch', 9, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Third Future-saga entry from the series'' home team No reported restarts or delays Strong review scores from 1UP, IGN, Game Informer at launch', true, 'v1'),
	('c97b8a0a-ded2-4e1b-91a3-cd24d4a8ba45', '64dd4cc9-c986-457f-a456-6adf4fd46c98', '2026-10-21 19:00:01-05', 'lock', 9, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', '1791d13e-fc52-4de7-90dc-971684ccf13a', '2026-10-21 19:00:00-05', 'launch', 20, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Director handed from Ted Price to Marcus Smith Studio split across Resistance 3 and the EA multiplatform project (announced May 2010) Weapon wheel and health bar restored after Resistance 2''s mechanics drew fan complaints Series momentum softened after Resistance 2''s divided fan reaction', true, 'v1'),
	('b4452ad6-bec0-401e-ae8d-569e01c982f1', '1791d13e-fc52-4de7-90dc-971684ccf13a', '2026-10-21 19:00:01-05', 'lock', 20, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('cac7d3f3-e100-49b3-9544-92024e1e7c30', '80206d75-4905-4c38-a132-d29c3ab6128e', '2026-10-21 19:00:00-05', 'launch', 43, NULL, NULL, 'Mixed', 'Official prediction. Weight version v1. Revealed as Overstrike (E3 2011), reworked and rebranded as Fuse in Aug 2012 Allgeier told IGN focus tests saw the stylized look as ''a game for their younger brother'', prompting an older-appeal pivot Delayed from March 2013 per EA''s Q3 earnings Re-reveal criticized as generic; first multiplatform and first non-Sony publisher in years', true, 'v1'),
	('54ead3a5-0461-4281-a380-7ba8b65df913', '80206d75-4905-4c38-a132-d29c3ab6128e', '2026-10-21 19:00:01-05', 'lock', 43, NULL, NULL, 'Flop', 'Case-file outcome: Flop. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('7c76e72c-ad2d-408c-86bc-2f82817b45eb', '26c0cac3-2572-449a-8964-e8e7b50cba66', '2026-10-21 19:00:00-05', 'launch', 19, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. New IP with Insomniac''s irreverent tone; studio kept IP ownership New publisher and new hardware; engine reworked for Xbox One First open-world game for the studio', true, 'v1'),
	('6aa77233-e938-4508-ae62-5d794a4c3285', '26c0cac3-2572-449a-8964-e8e7b50cba66', '2026-10-21 19:00:01-05', 'lock', 19, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('cd6d5930-ab22-48a2-961a-5843289c1bdb', 'd14a4c67-556c-40b1-8fec-6758db327529', '2026-10-21 19:00:00-05', 'launch', 15, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Slipped from 2015 to April 2016 to align with the film and add polish Developed in parallel with the movie, sharing assets Reimagining of the studio''s own 2002 game by veteran directors', true, 'v1'),
	('53af0a19-cc4f-4e33-b32d-cec894675f43', 'd14a4c67-556c-40b1-8fec-6758db327529', '2026-10-21 19:00:01-05', 'lock', 15, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('7d7d12a2-707c-4164-9473-4e15df60f1bb', 'd6e23995-054e-44e1-af5f-3609d9c54352', '2026-10-21 19:00:00-05', 'launch', 16, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. ~4-year development by a stable team First licensed superhero game; open-world experience from Sunset Overdrive Pre-launch ''puddle-gate'' downgrade claims; Insomniac denied a downgrade with humor', true, 'v1'),
	('36646e12-e5c6-44aa-89b1-a0469f4212fc', 'd6e23995-054e-44e1-af5f-3609d9c54352', '2026-10-21 19:00:01-05', 'lock', 16, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('5e27ce33-5a66-4992-9ede-d91585b2e705', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', '2026-10-21 19:00:00-05', 'launch', 15, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. PS5 launch title built during the pandemic Smaller scope; Sony''s Simon Rutter called it ''an expansion'', Insomniac called it standalone Same universe, engine lineage and team as 2018''s hit', true, 'v1'),
	('66ec6196-d35e-444b-924d-71cee07d5ce0', 'cb5c0dcf-ecb8-4127-96dd-d74ab5750760', '2026-10-21 19:00:01-05', 'lock', 15, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('05c29234-fae4-4983-beca-7f100dfe43d2', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', '2026-10-21 19:00:00-05', 'launch', 11, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. New-hardware showcase built through the pandemic Staff publicly said they shipped it on 40-hour weeks without crunch Well-received gameplay demos at Gamescom 2020 and State of Play 2021', true, 'v1'),
	('a42eb54d-a00f-4b89-8fa0-d433de8ee81e', '39355d41-6aa1-4576-aeb8-f0e38e45c0ca', '2026-10-21 19:00:01-05', 'lock', 11, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('8172946f-5462-4632-a948-4f4fc4abde98', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', '2026-10-21 19:00:00-05', 'launch', 11, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Returning creative and game directors from the 2018 game Direct sequel in the studio''s proven formula Budget ($315M per leaked data) only became public after launch', true, 'v1'),
	('f0774d99-5e67-4a92-b0cb-35e4bb4b6b2c', '186c0eda-71a5-4d07-9f35-b1b234a2ff8e', '2026-10-21 19:00:01-05', 'lock', 11, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('a95408fa-9dce-4727-9635-d6e64b6bf7ac', '08856597-8458-441c-b363-f966e2eec895', '2026-10-21 19:00:00-05', 'launch', 47, NULL, NULL, 'Mixed', 'Official prediction. Weight version v1. Original creative director Brian Horton left in 2024 and game director Cameron Christian was replaced; studio founder Ted Price retired in 2025 Dec 2023 ransomware leak exposed an early build; Feb 2024 Sony layoffs hit Insomniac mid-production; leaked data put the budget at $305M Pre-launch previews drew complaints about linear, scripted sequences and character designs; studio leads called the online reaction an ''unrelenting barrage'' and said fans ''will always find stuff to complain about'' Linear, mission-based melee action differs from the studio''s open-world Spider-Man games', true, 'v1'),
	('2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. This was a debut game from a studio founded in 2010, but GameSpot reported its staff came from Codemasters, Bizarre Creations, Black Rock and Rockstar North. The team knew the genre but had not shipped together. The game moved Forza from a track simulation to an open-world festival racer, which was a real tonal shift for the franchise''s fans. Turn 10 sought out Playground for extra capacity and supplied its engine and handling tech. No turmoil or mandate changes were reported.', true, 'v1'),
	('8a29ab2d-a2a1-4a68-92b3-fd18c89fd724', '5c159d5d-2864-48b2-80c7-1d2a6aefcc52', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('cb938708-48ae-44e7-96ec-d2b27f0e859d', 'e2572bc1-052c-4121-b2ba-70c23bd576f5', '2026-10-21 19:00:00-05', 'launch', 9, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. The original leadership stayed in place, with Fulton moving up to creative director. It was a cross-generation launch, with the Xbox 360 version split off to Sumo Digital on the older engine. That added some production complexity. It kept the first game''s festival formula, moving the setting to southern Europe.', true, 'v1'),
	('b03890ff-add4-429a-af3f-796a08395a92', 'e2572bc1-052c-4121-b2ba-70c23bd576f5', '2026-10-21 19:00:01-05', 'lock', 9, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('432ab823-6720-495b-91a2-9ef7f5e0de07', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', '2026-10-21 19:00:00-05', 'launch', 6, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. The same core leads returned (Fulton, Askew, Roberts, Penrose), and concept work began right after FH2 shipped in 2014. It was the series'' first PC release, through Microsoft''s Windows Store and Play Anywhere. This was a platform push, but not a design mandate. The game moved to Australia with the established formula and a team that had shipped two Horizon games.', true, 'v1'),
	('7d29a12e-5cf3-4933-9c3a-e92f9be29cd9', 'dbaddc6a-718c-404f-8b1d-4ac80590d4a2', '2026-10-21 19:00:01-05', 'lock', 6, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('334aaae4-344f-403a-a0ff-f6ac7eef2134', 'b75faae0-9d9c-48f7-b198-93d298297b13', '2026-10-21 19:00:00-05', 'launch', 6, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Fulton directed again, with a returning core of producers, programmers and artists. The Microsoft acquisition closed in mid-2018, a few months before launch. No mandate changes were reported, and Raeburn said the RPG plans drove the deal. It moved to Britain and added dynamic seasons, an evolution of the formula rather than a departure.', true, 'v1'),
	('5b23e3bb-5d27-4393-a678-a7189da9b490', 'b75faae0-9d9c-48f7-b198-93d298297b13', '2026-10-21 19:00:01-05', 'lock', 6, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('c35a0dda-9b30-4cb8-bd47-68832b3baa34', '78395fec-848b-44e1-a143-a3987a5ac775', '2026-10-21 19:00:00-05', 'launch', 10, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. This was the first Horizon not directed by Ralph Fulton, who moved to the Fable team. Mike Brown, previously a designer on FH4, took over. It was built alongside the Fable team''s expansion, but no turmoil was reported, and it launched as a cross-generation title on Game Pass. It kept the formula and moved the series to Mexico.', true, 'v1'),
	('3ffb42b7-69fc-4ad4-ab17-1577c0ada682', '78395fec-848b-44e1-a143-a3987a5ac775', '2026-10-21 19:00:01-05', 'lock', 10, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('9538600a-8eff-429d-8d0c-02c6b6058b75', '57707db5-197f-46a7-80d4-b5b2375158a9', '2026-10-21 19:00:00-05', 'launch', 16, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Co-founder Raeburn had left in 2022 and Fulton was directing Fable, but long-time Horizon staff (Arceta, Roberts, Ellert) stayed on. It was the longest gap between Horizon games at about 4.5 years. Partner studio Turn 10 lost nearly half its staff in July 2025, and about 155GB of preload files leaked unencrypted on May 10, 2026, nine days before launch. Xbox announced the PS5 version for later in 2026, but it is still undated, and Tom Warren said in August 2026 he did not expect it that year. Pre-launch sentiment was strong: Japan was described as long top of fans'' wish lists, and the game logged 500K+ Steam pre-orders a month out.', true, 'v1'),
	('f926e97b-be3c-41fc-bf9b-3bfebfa48246', '2c2f6d59-b112-4cc0-a56b-9674f26a4ffa', '2026-10-21 19:00:00-05', 'launch', 44, NULL, NULL, 'Mixed', 'Official prediction. Weight version v1. Development has run about 10 years since the team formed in 2017. GamingBolt summarised reports that it was scaled down in 2022 amid ForzaTech struggles, Wikipedia cites a reported internal identity crisis, and an unconfirmed July 2026 rumour says it went ''uncomfortably'' over budget. The release slipped from 2025 to 2026 (Feb 2025), then from autumn 2026 to Feb 23, 2027 (May 2026, partly to avoid GTA VI). Windows Central''s Jez Corden reported a Microsoft push for in-house engines. Narrative lead Anna Megill left in 2023 and other developers departed, but director Ralph Fulton has stayed on. It is the racing studio''s first RPG, needing outside co-developers. The June 2026 30-minute demo drew strong praise, with concerns about stiff lip-sync and combat.', true, 'v1'),
	('63916754-76b0-44fb-931d-f09d8a04bf66', '714133c0-6bec-4283-89c6-7400984cfd04', '2026-10-21 19:00:00-05', 'launch', 16, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Core GTA leads were all in place: Benzies producing, Houser writing, Garbut on art. Delayed in August 2007 from Oct 16, 2007 to April 2008, citing PS3 technical difficulties. Some key developers reportedly worked 12-hour days. New RAGE/Euphoria engine and a grittier, more realistic Liberty City were a deliberate shift from San Andreas. Debut trailer crashed Rockstar''s site; budget estimated at over $100M.', true, 'v1'),
	('5eacf9c1-abcd-44e0-b797-b0c6c9c47d54', '714133c0-6bec-4283-89c6-7400984cfd04', '2026-10-21 19:00:01-05', 'lock', 16, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', '2026-10-21 19:00:00-05', 'launch', 24, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Missed its original late-2009 and April 2010 targets before landing on May 18, 2010. Public accusations about Rockstar San Diego conditions included 12-hour days, six-day weeks and below-average raises. San Diego''s first open world on this scale (1,000+ person team) as a big leap from Red Dead Revolver. Analysts estimated the budget at $80-100M. Houser and Benzies were still involved as writer and designer.', true, 'v1'),
	('4efcc6c0-087b-46f2-b953-dde3d66dd593', 'bebdeeef-7db5-4cc4-aa19-562afee9fe89', '2026-10-21 19:00:01-05', 'lock', 24, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('7d69ccbf-5d51-448c-96eb-bba8536aefd4', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', '2026-10-21 19:00:00-05', 'launch', 39, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. The franchise''s creators at Remedy (Sam Lake) were not leading development and consulted only late in development. Slipped repeatedly: late 2009, then 2010, 2011, March 2012, and finally May 2012. Built by a patchwork of at least seven Rockstar studios. It moved Max to São Paulo with a stylistic shift. Dev start year is approximate; it was first targeted for late 2009.', true, 'v1'),
	('647cd9c7-17ba-4b5c-91e2-44c0c439f370', '3cb022ab-1979-469e-b8ef-f311f21ad2d9', '2026-10-21 19:00:01-05', 'lock', 39, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('7a8878ce-f0d2-4a24-bc69-c970c256dd52', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. The GTA IV leadership team was intact: Benzies, Houser, Garbut. There was one delay, from Q2 2013 to Sept 17 for polish. The estimated $265M development and marketing budget was the largest ever at the time. A return to Los Santos with three protagonists stayed within series expectations. Won Spike''s 2012 Most Anticipated Game award before release.', true, 'v1'),
	('0aa3d686-99ec-450d-ab17-1082bb4545b3', '47916e9e-4fe4-44b5-8d65-cbda8d1efb42', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('5dfb6edc-e547-4425-8a32-9f47aca41906', '43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', '2026-10-21 19:00:00-05', 'launch', 21, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Launched two weeks after GTA V as a separate persistent online world funded by microtransactions. Rockstar''s multiplayer experience was GTA IV and RDR match-based modes, not a persistent live service. Launch had connection failures and lost progress. Rockstar patched it on Oct 5 and 10 and paid players GTA$500K. Dev start year is shared with GTA V''s 2008 start (approximate).', true, 'v1'),
	('9cbdc6d2-8227-46ee-a2a0-99b302f3adef', '43b338ac-41de-4bdc-b99c-0f4ae4fb2caa', '2026-10-21 19:00:01-05', 'lock', 21, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('ffcc475c-5caa-482b-a70a-069a17036328', 'f16304da-9329-4d45-914f-e66740c28b5d', '2026-10-21 19:00:00-05', 'launch', 21, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Leslie Benzies, a designer on the first game and Rockstar North''s former president, left in 2016. Houser stayed and wrote the game. Delayed twice, from H2 2017 to spring 2018 and then to Oct 26, 2018. Development ran 8+ years. Days before launch, Houser told Vulture the team had worked ''100-hour weeks'' (later clarified as senior writers for three weeks). Kotaku interviewed 77 current and former staff, who described mandatory overtime and a ''culture of fear''. Analysts predicted 15M-25M first-quarter copies.', true, 'v1'),
	('6769d54e-7123-4eb6-9750-204bcc24633f', 'f16304da-9329-4d45-914f-e66740c28b5d', '2026-10-21 19:00:01-05', 'lock', 21, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('643e6234-49d6-41a9-96df-5658bb63b27f', '932dfcda-b821-47e3-adb0-d2fc5244adee', '2026-10-21 19:00:01-05', 'lock', 22, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('8562b758-5f03-4328-bc20-5847f517d115', 'c9fbfbb8-4fdf-498e-a615-f3d8771e8b14', '2026-10-21 19:00:00-05', 'launch', 21, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Launched as a public beta a month after RDR2. The full release followed on May 14, 2019, and a standalone version in Dec 2020. Built by the same team coming off the 2018 crunch reporting. Rockstar now had five years of GTA Online live-service experience to draw on. Dev start year is shared with RDR2 (approximate).', true, 'v1'),
	('1d6c44aa-2905-4d0c-8b34-55cb2ed3e7a4', 'c9fbfbb8-4fdf-498e-a615-f3d8771e8b14', '2026-10-21 19:00:01-05', 'lock', 21, NULL, NULL, 'Mixed', 'Case-file outcome: Mixed. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', '182bd57d-beaa-4c9f-bb79-13b3ca888643', '2026-10-21 19:00:00-05', 'launch', 43, NULL, NULL, 'Mixed', 'Official prediction. Weight version v1. Outsourced to Grove Street Games, mainly known for mobile ports, rather than the original Rockstar North team. Dan Houser and Leslie Benzies had both left. Moved from RenderWare to Unreal Engine 4 in about two years. More than 100,000 textures were upscaled with AI. Kotaku leaked the project in Aug 2021. The original versions were delisted on Oct 13, 2021, drawing preservation criticism weeks before launch. Metacritic shown is PS5 (54). Other versions: Xbox Series 56, PC 49, Switch 46.', true, 'v1'),
	('7c5beeb5-9a29-47fe-9910-455e638bb687', '182bd57d-beaa-4c9f-bb79-13b3ca888643', '2026-10-21 19:00:01-05', 'lock', 43, NULL, NULL, 'Flop', 'Case-file outcome: Flop. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'f4c2e781-cd59-479e-85ef-3bbe4dcbfd0d', '2026-10-21 19:00:00-05', 'launch', 30, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. First main GTA since 1997 not written by Dan Houser, who left in 2020. Benzies left in 2016. Nelson, Garbut and Humphries remain. Delayed twice: from 2025 to May 26, 2026 (announced May 2025), then to Nov 19, 2026 (announced Nov 6, 2025). Preliminary work began in 2014, early development in late 2018, and full production in 2020. In Sept 2022, 90 videos were leaked via a Slack hack, which Rockstar said cost $5M. A 2026 map leak followed. In Oct 2025, 34 staff were fired (31 at North), and the tribunal is ongoing. Game Developer reported in July 2026 that overtime was built into contracts. Trailer 2 drew 475M views in 24 hours. Take-Two said pre-orders ''vastly'' beat forecasts. The Aug 2026 gameplay reveal got mixed reactions, and the game is $79.99 and 30fps on consoles.', true, 'v1'),
	('868276e5-4e5a-4574-adc0-415b38000f04', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', '2026-10-21 19:00:00-05', 'launch', 9, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Same core team as Sly Cooper, with Fleming producing and Fox leading design (Wikipedia). No delays documented, but the engine was rewritten (Wikipedia). Moderate drift: hub worlds, health bars and playable Bentley and Murray changed the first game''s structure (Wikipedia).', true, 'v1'),
	('e2559c26-c5aa-4ade-874e-76f29c958c85', 'd2d8439d-3fcd-4fbb-a78b-681fc26bf0c0', '2026-10-21 19:00:01-05', 'lock', 9, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('4d793b13-0113-4fa3-970d-2a23a54f2de5', 'd0263f68-88b5-4485-9deb-03eaa585191a', '2026-10-21 19:00:00-05', 'launch', 12, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Wikipedia says the game ''was rushed into development'' after Sly 2''s success, about a one-year turnaround. Leads were unchanged: Fleming, Fox and Zimmerman (programming) all credited (Wikipedia). Third entry in the same genre from the same team; adding 3D-glasses sections was a gimmick, not a drift.', true, 'v1'),
	('099c5292-d690-4af8-870e-5f41ae8e4502', 'd0263f68-88b5-4485-9deb-03eaa585191a', '2026-10-21 19:00:01-05', 'lock', 12, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'b1083685-8fe7-410f-8c43-989bb1522db8', '2026-10-21 19:00:00-05', 'launch', 21, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Team fit was the big risk: after six years of stealth platformers, a team of about 60 made its first open-world superhero game over roughly three years (Wikipedia). A new IP with a much darker tone than Sly, judged against the studio''s family-friendly audience. Pre-launch comparisons with Radical''s near-identical Prototype, which shipped weeks later (Wikipedia).', true, 'v1'),
	('c7fc7152-1881-4817-9ba8-bc1ac32fa7c8', 'b1083685-8fe7-410f-8c43-989bb1522db8', '2026-10-21 19:00:01-05', 'lock', 21, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('bb616be1-c75a-4a14-8a2f-8a00310d1bbb', '56cd1b70-8056-4728-8d96-1d9b57fa9ca3', '2026-10-21 19:00:00-05', 'launch', 19, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. The studio walked back Cole''s redesign after fan backlash and recast his voice actor, Jason Cottle, with Eric Ladin (Wikipedia). On audience stance, Sucker Punch said it was ''taken aback by the uproar of fan support for the original Cole'' and blended the two designs (Wikipedia). Same director and genre as the first game; a user-generated mission system was added and tested in an April 2011 beta (Wikipedia).', true, 'v1'),
	('d91ac899-d33e-4011-af5b-eba7a8a79506', '56cd1b70-8056-4728-8d96-1d9b57fa9ca3', '2026-10-21 19:00:01-05', 'lock', 19, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('1069b6d9-c07c-4948-9336-bbaae977fadf', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', '2026-10-21 19:00:00-05', 'launch', 17, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Lead designer Jaime Griesemer left Sucker Punch in March 2014, the month of launch (Wikipedia; Engadget). Built for PS4 while the hardware was still being designed; the team grew to 110+ (Wikipedia). A new protagonist, Delsin Rowe, replaced Cole, in a Seattle setting (Wikipedia).', true, 'v1'),
	('84102b02-c292-4f89-86d5-b3f06a3d3bbb', 'ef9dc26b-001b-41cc-bae7-64e7a2879349', '2026-10-21 19:00:01-05', 'lock', 17, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'c5917502-b231-4497-90ab-bda807315168', '2026-10-21 19:00:00-05', 'launch', 18, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. SCEA confirmed a ''reduction in workforce'' at Sucker Punch the week before launch, during Sony''s company-wide plan to cut 5,000 jobs (Engadget). Lead designer Griesemer had left in March (Engadget). A smaller standalone spin-off starring Fetch, on Second Son''s engine and city (Wikipedia).', true, 'v1'),
	('5e156616-48c4-4278-a490-a81fceb58636', 'c5917502-b231-4497-90ab-bda807315168', '2026-10-21 19:00:01-05', 'lock', 18, NULL, NULL, 'Solid', 'Case-file outcome: Solid. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('8a891bf8-ca5c-4909-adf5-adb55c466405', '932dfcda-b821-47e3-adb0-d2fc5244adee', '2026-10-21 19:00:00-05', 'launch', 22, NULL, NULL, 'Solid', 'Official prediction. Weight version v1. Six years in development, the studio''s longest, and a three-week COVID delay from June 26 to July 17 (Wikipedia; Gematsu). A new IP: a feudal-Japan samurai open world, far from inFamous''s superhero action (Wikipedia). The open-world experience carried over; melee swordplay and historical setting were new to the ~160-person team. Leadership was continuous: Fox and Connell led the game, Fleming still ran the studio.', true, 'v1'),
	('cae58698-00d3-40f9-b520-b3dd1d286d11', '20f363e5-1f8f-4944-ac78-928a997bcd89', '2026-10-21 19:00:00-05', 'launch', 13, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Same creative leads as Tsushima, and it shipped on its announced Oct 2 date with no delays reported (Shacknews; Wikipedia). Pre-launch, part of the audience called the game ''woke'' over its female lead, and voice actor Erika Ishii blocked hateful messages (LevelUp); separately, a Redditor filmed footage through the studio''s windows (Notebookcheck). On record, Connell told Variety that Atsu fit because ''Onryō are typically stories of vengeance from females'' and the team wanted an underdog origin story; this addressed character, not critics (Insider Gaming). A sequel in the same genre; new protagonist and Ezo setting, same formula.', true, 'v1'),
	('c13d7e11-3d67-4705-af71-9590aa090fd3', '20f363e5-1f8f-4944-ac78-928a997bcd89', '2026-10-21 19:00:01-05', 'lock', 13, NULL, NULL, 'Hit', 'Case-file outcome: Hit. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.', false, 'v1'),
	('388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'd78a4af5-257a-452f-991c-1eb2e3f63b1c', '2026-10-21 19:00:00-05', 'launch', 10, NULL, NULL, 'Hit', 'Official prediction. Weight version v1. Paid story expansion ($14.99, bundled with the Most Wanted roguelike mode) adding a new valley, a new character (Nagato) and Sekigahara flashbacks (VGC). Co-founder and studio head Fleming left before it shipped; the creative leads stayed (VGC Dec 2025). Built on the base game by the same team, with no development problems reported.', true, 'v1');


--
-- Data for Name: signal_scores; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.signal_scores VALUES
	('702c9819-ed20-48d0-bb09-082ae3096688', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('18bf2f06-5981-4b41-93fa-f279a242b010', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('7cd9d30a-cb3e-4bbd-b109-2da8204aaf31', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('c30597ff-c490-4429-939e-953e9f570b1f', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'franchise_drift', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('7b960e8b-072c-4504-83c8-515ec037f54d', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('03323cb8-42f2-42de-9a30-a3f79a886ee1', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('4586b2ca-8216-4c84-a0bf-2d85c373595d', 'a5661b7c-18f7-49d1-bbaa-70798e8468a9', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('bcf7d5eb-08e3-47fa-8571-6b0f7659d358', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('b04f8f54-46b2-4309-ba6f-98877d899610', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('63a192d8-7561-4e5d-b605-abd8be74aacb', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('968b3ff4-c9bb-448b-9daa-67ac4d5e198a', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'franchise_drift', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('9c5df2a9-327e-4270-ad5e-7f3cd34ae617', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f02351f9-b412-4dcf-a660-e075881291e6', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('4f0ffb30-f620-4559-b6ba-973dad8c7080', '0adb2799-e9b5-4fbb-bffa-eb3e21ed5a16', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('12632372-806d-4eff-ab98-8431d7d486e3', '8e643a4c-5393-4201-98a8-d02fd8837744', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('88aa4dac-3904-49a3-adc4-a426e984474f', '8e643a4c-5393-4201-98a8-d02fd8837744', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('b6475ff4-a40e-4cf1-abac-6ff72a4884c7', '8e643a4c-5393-4201-98a8-d02fd8837744', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('8cc0aeb0-1ed0-471d-8d36-b7dc0641285e', '8e643a4c-5393-4201-98a8-d02fd8837744', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('a3ff7b87-d435-493b-84df-144366fe7c7e', '8e643a4c-5393-4201-98a8-d02fd8837744', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('7e22277c-c89d-45f7-9713-e571454d1d0a', '8e643a4c-5393-4201-98a8-d02fd8837744', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('763d5b2a-3939-4233-99ae-00f1cc9eac27', '8e643a4c-5393-4201-98a8-d02fd8837744', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('11cf4ac3-bbd8-4c86-9c29-5a4ad2d449a7', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('4604cb7c-a228-4856-841d-0799ec8e087b', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('59ec7aa4-2a13-4585-9194-51aa7c3451e5', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('aa9b4494-dc28-47c0-a557-aa92aa01d6bc', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'franchise_drift', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('bf495e54-1ae4-4ccf-8d56-2385466b82d4', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('2dcb54d5-6cf4-4d6f-97f2-ffce82ba4370', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('3e4ba3eb-cb51-4702-8d0e-0107cecf7a30', '1cd66c48-b4c3-4818-8aee-5d607700f125', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f6ae8bff-70b9-4a42-8a04-59a968d368c3', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('08f3cae9-aad6-4fcc-ad9e-6cec953d0172', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f96d9d48-5768-460c-95fe-788aa1ab1efd', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('996c885b-8298-462f-9489-d635635ede71', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'franchise_drift', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('6378f74a-b848-477c-b7be-43be581afa26', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('c6e2bc26-f03e-44a9-960b-aa4ada0e8f31', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('358100dc-c4d6-47a3-9d19-cb541722e2c5', 'b7055539-da2f-4714-a46d-b16b9e90346b', 'team_genre_fit', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('124503c1-cecf-4fdc-ae11-72191552e652', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('2d1d389f-1432-484c-9099-f55124b6aba8', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'dev_turmoil', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('d7f071bf-cba2-4ab6-b8aa-b623a3179341', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('5cc2631c-7501-4e7d-8f37-1cd5f0189a46', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'franchise_drift', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('5e8c871f-513d-44cb-b11f-c2fd6413b9ab', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f8be44cb-ebb0-49be-ab6c-21e981852285', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('d2f81cb9-b135-4747-9bb8-84ff4c1cb3fb', 'd7f6209b-9765-478f-977f-8f2ee992d112', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('572860d9-d8d7-4614-b4f8-387cbbd5be1a', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('8619ab63-03c0-4b74-bf02-2c11ecc076f9', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('4dd6596b-0a3d-48e6-85cc-8e5d2dae8b38', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('9a6cbbec-11f5-43b2-8704-cfd828fe9f09', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('6f0ffaed-d9af-492b-af95-8824be232c70', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('2c2b4ff7-8ced-49ee-a57f-8c8ed77f22c2', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('11b1275f-dc7f-41d5-919d-18905692c9f4', 'aa2f1f1b-1621-4686-a35f-63e3f9629732', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('8098e9d7-6f92-4da8-b3d1-ecc0acadd986', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('1f695d0b-2904-4c61-8d4b-8a66a40b315f', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'dev_turmoil', 9, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f535108c-c55b-49f7-9223-1855d5df89fd', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'publisher_interference', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('a35e6469-fd32-4aac-b578-58bf2366e622', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'franchise_drift', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('d7cbe0bf-f098-445b-a78f-ad433a8788a1', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('70ad47d3-1b64-4408-b01b-41e0382b2ceb', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'audience_stance', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('bbed22af-1e9e-417c-9300-cdf22f7cf8b0', 'b4d475a5-6c75-4699-b968-b9b96741791b', 'team_genre_fit', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('a7d8b5d9-0705-4083-89f7-3c9d3eda3409', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f52953e1-c3d1-4eba-9793-b7817b850751', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'dev_turmoil', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('95b45db8-0769-43f8-a31b-8868f83cb529', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'publisher_interference', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('90b15ce9-aeb0-4311-a54d-914dcecf6058', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('026f4bfe-2643-4f7e-8459-6d7c797c996a', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('12eb9acf-afba-49ec-9652-982a6233f209', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'audience_stance', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('acaabb96-d512-4b26-bde4-ee11c9336e72', '6d62299f-cbbd-4a9e-97cf-ab81c75ea4c4', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('3b6aa07f-6b75-42ee-99f5-7fd72f098e48', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('f3cae044-3416-4976-9cd2-3f38feebf147', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'dev_turmoil', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('1125a89a-b135-49eb-917f-d7d599fd2f6a', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'publisher_interference', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('99d0e535-455d-45ae-a8c3-8324fa8eb8e5', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('e8f454e5-2602-4265-9c35-343edd316fe9', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('bf091a66-fcd6-4c08-b22b-22b707c61262', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('a626d602-08f8-454b-9891-70a8a07e6db3', '809cf8f2-76e9-49b2-ae0b-429bd8b8d6fe', 'team_genre_fit', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('1097732c-7b31-4175-b4de-e7ba8aa6375b', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'veteran_exodus', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('41090151-7047-46da-9d28-ee80ae74c86c', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'dev_turmoil', 9, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('313b5479-3395-4cb8-9e5f-b0dcfea0af65', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'publisher_interference', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('6f31c787-53c6-48c9-884b-a12b230e2287', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('31db9797-5846-4c61-92d0-42a4c7d620a4', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'messaging_over_story', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('95116b16-c26c-4779-b40f-15b705a8cb3f', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'audience_stance', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('35833021-2cc4-40c8-b7bd-0ade2464f8dd', '8d03da90-c723-42e8-9093-7e6fe5515e8b', 'team_genre_fit', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('57ef5e80-2da6-4bac-8048-45044597cbca', '462d9ed0-247c-461d-84b9-85786f8f8938', 'veteran_exodus', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('106fb81b-8a52-46ea-8491-051bd9227287', '462d9ed0-247c-461d-84b9-85786f8f8938', 'dev_turmoil', 10, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('9d66a31d-a3b1-4636-a8d5-fce0716d3a2b', '462d9ed0-247c-461d-84b9-85786f8f8938', 'publisher_interference', 10, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('d4c908c4-ceba-4874-997f-bc61cc680bfd', '462d9ed0-247c-461d-84b9-85786f8f8938', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('9894532c-6fe9-4254-9b78-720a36d606fb', '462d9ed0-247c-461d-84b9-85786f8f8938', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('c391b72c-a3f9-4b60-8b1f-9d505b8546a9', '462d9ed0-247c-461d-84b9-85786f8f8938', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('2b83f6e7-b926-47d8-80ae-f91cd14ccc08', '462d9ed0-247c-461d-84b9-85786f8f8938', 'team_genre_fit', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('142e56c1-a08c-482e-b36e-fc53b7f6c19c', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'veteran_exodus', 9, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('5827d4f0-f110-48ff-b70a-d4b7f48933ab', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'dev_turmoil', 10, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('227a754c-9741-4963-92a5-0eaa8fc6a7a2', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'publisher_interference', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('d0b2ddab-1f19-4fd0-a457-f7c37886c9f2', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'franchise_drift', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('55bd28a6-6c59-41bd-891f-27f30a73d989', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'messaging_over_story', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('4bca091b-64ad-4aa8-9f4f-4c1d69575ee9', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'audience_stance', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('a04687a6-3117-41e7-b1c3-b4e579b01e8c', 'dfa3070f-cdeb-4679-8bf1-ee8060ca5eb6', 'team_genre_fit', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6e17fa49-9546-4bdf-8ef6-c050dd5502b0}'),
	('9f3ea1a0-bfcc-4410-9a8d-bdb89879a9b5', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('7edf53cd-cbbf-45d3-9bf1-3c19d9f1ec3f', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('a494bfbf-a1fd-44c6-9bc3-a48a57ee81ac', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('eb845f5c-6aa9-4dd4-9811-da4426e50947', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('396d5e39-9c87-4f73-984a-835ba6015556', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('5f65ba58-86e7-493a-8645-1f6ca6ede751', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('78e5b677-d657-423a-a44e-69f29fa0a748', '1e6bcdf4-e45c-448a-b0f4-556cce2ed341', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('1d13aaf7-29ee-40bc-a36a-d1d8862d3dad', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'veteran_exodus', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('12139476-8ec4-45c6-8307-d4b8e2d1c670', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('fb60c29a-9eec-4127-b37c-9f7c4feebe84', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('972c1961-ffb4-481e-930a-9c97ff8cf119', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('035745f5-7c4e-4109-9368-97faf7644f73', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('021d697a-cfec-4f3e-b2ce-243882b61753', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('5165a524-d13e-44cb-9500-abc6cb8898d1', '9744a14d-d46c-4bff-8ec0-cf2cdee205d0', 'team_genre_fit', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('efd9b0d2-fdc9-48ec-9659-e1f9ac95cb39', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'veteran_exodus', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('de9fabba-b535-4c41-b318-cb2b75a2cd79', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('df86305a-8a0a-49ad-932e-1a4a9bd0a6a2', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'publisher_interference', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('06cecf0f-90e6-4aeb-88cf-626413743e7a', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('77517f3b-e2fa-4b7d-9626-574e0d4d8447', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'messaging_over_story', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('90e767e2-c26d-462c-aebd-3089c1591113', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('782db4e8-265c-4c5f-8194-2d3b9ff71e6f', 'ff23ad5a-6e68-4016-abf2-3533e91be2a4', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('41d79b98-92c3-4c06-9f2d-043aaddece75', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'veteran_exodus', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('8f6ae490-7b91-4d07-b02d-b7dd82fd0c55', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('b19c5102-e9e0-487c-be85-b400087cdcde', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('03a235b1-3e1f-4a09-a93b-d7f0b2c487d0', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('4feacd4a-419c-44a5-953c-3774e1fb14d6', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('1185e0c1-6462-483b-a468-a3c0b828bc5b', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('b7b37e55-8b5c-4cc5-919c-4ceb29680e45', '83d1e048-f531-4aee-ac45-63ac17f07ed2', 'team_genre_fit', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('e15e9569-9f62-4598-a46c-ade80cb09d25', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'veteran_exodus', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('21826230-6c2e-49a3-9146-23bd9307eb03', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('0c944200-83ad-4ec4-b8ea-366b1b12239d', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'publisher_interference', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('6c919e3b-e209-4296-9337-9456591d7ab4', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('b29f2d38-4200-4810-8669-bd821af3d7ae', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('ab015075-cfdb-4e06-a895-a8419bf60233', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('6e7832a7-4e18-4bf0-b046-d549e2135958', '83fa91af-cd46-46b7-bdaf-832f9ecca770', 'team_genre_fit', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('1a850c4b-e7f7-4309-9569-5a62cb9f6629', '538af8b1-a742-4077-87d7-57d8705d899f', 'veteran_exodus', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('400f7480-325b-46b7-8ac8-e7e3723942f0', '538af8b1-a742-4077-87d7-57d8705d899f', 'dev_turmoil', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('63a9630b-561e-43ad-b6c6-c71df786e8b3', '538af8b1-a742-4077-87d7-57d8705d899f', 'publisher_interference', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('3dfbee26-e33e-4628-a387-c9fabf4bb4d2', '538af8b1-a742-4077-87d7-57d8705d899f', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('3aeb71db-d4d0-4b11-8f38-65e77f39712d', '538af8b1-a742-4077-87d7-57d8705d899f', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('2aadf683-07e7-42f6-84fa-925cc7b1e5d6', '538af8b1-a742-4077-87d7-57d8705d899f', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('423f3d11-d62b-4090-8913-37081bf50f40', '538af8b1-a742-4077-87d7-57d8705d899f', 'team_genre_fit', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8}'),
	('b6334f42-6c19-40bd-9a03-dfde354a31c1', '674f639f-0c6e-4caf-a966-5840271ba210', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('d167e293-28ed-45d8-a099-ce3b70de0e8f', '674f639f-0c6e-4caf-a966-5840271ba210', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('14769d9a-682b-4451-b256-aa1c397b223b', '674f639f-0c6e-4caf-a966-5840271ba210', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('205b3681-b91e-4499-a4ff-52643b7d6c23', '674f639f-0c6e-4caf-a966-5840271ba210', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('1eca666c-d5f3-476d-9292-cb3f41ec6557', '674f639f-0c6e-4caf-a966-5840271ba210', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('a76ead06-122b-4a56-a0c2-37f4827b2a49', '674f639f-0c6e-4caf-a966-5840271ba210', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('dbb1e163-a36c-44c1-bc05-6f96907434b2', '674f639f-0c6e-4caf-a966-5840271ba210', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('8511b058-5946-41e1-bbed-ec98ee825ba8', '674f639f-0c6e-4caf-a966-5840271ba210', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('116bc0e4-3f50-4541-b2f3-3b3361127636', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('59fa5bd1-fa79-41f9-98e6-6d0423153eb9', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('8dd36f59-e37f-431d-94fd-de72e4ff070b', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('2556d0fd-3ce3-448f-adce-5c2d8308a38f', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('0501cdfc-4f5a-463a-a514-1073a0885e6a', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('a5ce285f-099e-48b3-bb69-7197443a3713', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('089315a7-b349-4b7f-9bd6-08c3eb231d76', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'team_genre_fit', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('6c8db33e-8a7f-41f9-8133-98b472ebb661', '3b47096a-ebd2-410b-9ea5-6138535ef728', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('15d6593a-a0a6-4770-96ff-380aed0a3508', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('dc21cca3-cf5f-4641-bed8-04a89f517e3f', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('cffa185f-9040-4d39-8f01-141bc1f22f38', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('26ce2b45-d800-4f0a-a709-dc65e690c9fe', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('eacdb761-bb9d-4e47-a721-a55c6f102988', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('38c1b7d2-cb9c-44a0-91f2-a1ecacc82888', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('ee4eee47-cafe-4ef8-9b50-3c7b16364b42', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('caf68e32-79f0-4fb0-8d23-6ceea359b037', 'd6d0c90c-c556-4c75-a43e-9bc816342403', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('59859139-66c2-44d3-8db2-c9e87fe15b82', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'veteran_exodus', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('e72d9712-b171-4ce2-8296-173c8b02ad6d', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('56f21bff-8975-4c3f-96a9-733ef1901041', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('5987a8b0-f37a-461d-bcc0-de0a2be4ceed', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('748cd09c-2647-45b3-9c5b-6e9b2086cf78', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('4a1c7008-855c-4fd1-a909-f847665f2196', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('cb5283b4-1e55-4618-bd69-37ec082f1ff2', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'team_genre_fit', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('e5035f67-5567-4228-8f84-129a4ec0b1a4', 'a5ea6900-1f0a-4266-80ee-cfebf340cd78', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('440b4ff3-0d83-4a2e-8cd8-d41ff5eb6d99', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('14855766-0c30-4ec0-9084-e99cd859882c', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'dev_turmoil', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('29433201-8b9b-43df-bcba-88a768916a4f', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('7d42ffd8-58b2-4592-9f81-406dd30406de', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('9c6cc951-8ffc-493b-9926-9b1823f7f427', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('6f521665-8315-4b6a-af42-ff89f8746a9b', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('62328a32-1e46-46fe-9bfa-ec0b59ae0d41', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('57b8dd57-a893-4368-b62c-b43cb430670c', 'cbeb8651-a334-4552-a9ec-806ed20b1e47', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('9baea985-e4f5-404e-abb5-05efaa6c8096', '32979cd7-c906-4104-bfe7-fa692f69b454', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('e98ce1a2-8358-48fc-bd20-0000eacc48ed', '32979cd7-c906-4104-bfe7-fa692f69b454', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('67243af9-e075-4715-a51b-d066cb9c100b', '32979cd7-c906-4104-bfe7-fa692f69b454', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('bcc5f564-9ad3-4013-8c50-d3136814e5b8', '32979cd7-c906-4104-bfe7-fa692f69b454', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('dc8aea1b-0928-430f-b65c-6f21f02c9100', '32979cd7-c906-4104-bfe7-fa692f69b454', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('1a5c7852-1e5e-4b6a-8bc6-118fcebf8478', '32979cd7-c906-4104-bfe7-fa692f69b454', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('6d2c15aa-1b83-4f4a-9fc5-321184e4de6a', '32979cd7-c906-4104-bfe7-fa692f69b454', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('cc2bbaf4-699d-41ca-a5aa-59e76dd08288', '32979cd7-c906-4104-bfe7-fa692f69b454', 'public_sentiment', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('5978b0e4-d140-438c-9b3d-832703b6ba04', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('73278eb8-a81e-4458-89af-581f5eff4d87', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('88b51a3e-a407-4e39-9062-64367044e886', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('a31f99fe-a99a-42f3-a517-ef976651a7d3', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('4426e7b4-4c62-4faa-b30a-90fc800c931e', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('f592ac46-97d0-45c5-8d2d-75243c6fba71', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('275f0ff2-6612-435c-8ce2-f23e5ba4878a', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('c877d9b0-0bce-4723-a89b-f310924b4520', 'cacfc349-0f73-4859-8dee-ca4aabf5562b', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('176c833b-0d57-4273-87e5-df98922da2ef', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('f0e1a486-b204-4323-86d0-b0bde4722f55', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('9ba317f8-98cd-4b9a-bc4f-40f61c8e57c6', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('f32c7745-9b5c-491d-82cb-693f03e9761f', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('8e2b4866-f458-4df1-b7ac-6c61ee53689f', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('05ecbcdf-7b17-4638-9e30-c6eef4a8d3ab', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('a12588ef-e655-476b-9db2-17fbf11bd72e', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('c79fbe12-d84b-44b6-b2c7-98797e4c49cf', '58a5403f-8f7e-4c86-ab12-d926660624eb', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('9d7169ea-d098-4053-9a4c-110755d0ed66', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('94eeb944-8609-431e-b5c4-b43156c2392a', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'dev_turmoil', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('4abf1a57-cf7a-41b9-8d11-274312f5168c', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}');
INSERT INTO public.signal_scores VALUES
	('14600974-2b0d-42aa-b292-0f65ab9670d1', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('abbe55ea-18b2-42ec-8bcb-ca031bca5a06', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('bbdad927-0b03-4d12-bd26-1fff42af9823', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('2d216cc3-1cc4-4ad9-b002-06e2833c7f66', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('d5267b07-c6a2-4cd4-859b-c7dda5533aa1', 'b3c670b6-d5d6-4320-acaf-34d373d15d60', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('92a38aab-e8ad-4c39-9ef0-c20934df764f', '75dcab93-7f9d-443f-b905-86574625d982', 'veteran_exodus', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('d191eb98-2e22-4ffa-b743-24366b977824', '75dcab93-7f9d-443f-b905-86574625d982', 'dev_turmoil', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('0c0b90f0-60e0-4c99-a922-549120bf15ab', '75dcab93-7f9d-443f-b905-86574625d982', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('93c32545-5a12-4717-a311-c321780101f1', '75dcab93-7f9d-443f-b905-86574625d982', 'franchise_drift', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('fc958a7f-89bf-4a7c-b53c-da942579fc78', '75dcab93-7f9d-443f-b905-86574625d982', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('72e50743-f84a-45e4-be05-b28eeb4455be', '75dcab93-7f9d-443f-b905-86574625d982', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('fb406752-1a70-48e5-9540-aa77b4a59f3a', '75dcab93-7f9d-443f-b905-86574625d982', 'team_genre_fit', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('3133a48f-b74d-429c-a166-3050589c3111', '75dcab93-7f9d-443f-b905-86574625d982', 'public_sentiment', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('7981d3e2-2576-429d-a0db-8a6a2dafe995', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'veteran_exodus', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('df19c6b0-7900-4474-8d76-121a129321db', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'dev_turmoil', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('d0df52ae-69fa-4595-85cc-a65985e02b8b', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'publisher_interference', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('73d39b46-ca14-4070-90c2-0cccbf55af80', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('ec03ba85-2287-4ea4-a566-d8b5aad424d0', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('305ab690-b6ab-40e4-b228-aa3e8ffde7b0', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('6d98e39f-6357-444e-9a76-e65ad20ae2d1', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'team_genre_fit', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('b2833232-f274-48e8-be79-8efd825080a9', '6193b5c7-740c-41d4-8d7c-23eae24857d8', 'public_sentiment', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{a22aee3b-62b8-4929-a122-21c56bd13bfe}'),
	('22ce6ff3-c009-45bb-85fd-3d2b041ca4e6', '831d97ca-e53e-4073-b383-74be080d01ce', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('22d56b66-d675-4f47-9289-85bde29fcefb', '831d97ca-e53e-4073-b383-74be080d01ce', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('262a00fa-372b-4a43-9e57-4cf63a3c79ce', '831d97ca-e53e-4073-b383-74be080d01ce', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('13a1edb8-23ba-4ef8-9d7c-fc4323bbcd28', '831d97ca-e53e-4073-b383-74be080d01ce', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('5a2557bd-5350-46e9-b67d-7906bb4ed091', '831d97ca-e53e-4073-b383-74be080d01ce', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('4cc2d92e-5c30-4ae6-adb6-7044ff595fde', '831d97ca-e53e-4073-b383-74be080d01ce', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('da6edbec-3b6d-4cf4-81c3-06f9917766c6', '831d97ca-e53e-4073-b383-74be080d01ce', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('9590aab1-8633-41cf-ae7a-9e956d4b5cfa', '831d97ca-e53e-4073-b383-74be080d01ce', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('a32d000a-e5e4-485b-beca-cc083f6a1571', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('8d391990-01f8-44d8-be13-33d887e71223', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('e1c87022-6051-4d60-bb7d-0597c43ede7c', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('0ca28d89-5abc-4bcd-8297-1836725771c2', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('c5fceed3-7c93-4b3f-90ae-8fec261a5ce4', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('94624cee-aa2f-496f-8e24-2f34beac2a16', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('f879547e-a080-4675-9605-c5be8ebcba78', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('b9567603-74be-47c1-bd31-b64219c1a594', '6c22d05c-abc8-49f7-9faf-b5a09b0126ae', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('cd5481c8-ec88-4ade-95a1-fa31ab4d4b72', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'veteran_exodus', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('e67a1165-7882-4263-8afc-8cc4c083c721', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'dev_turmoil', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('af77b833-7f83-4556-8849-0bd123a250e4', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'publisher_interference', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('4b16b0ea-449a-48fa-9ac2-2c51a39b3cd8', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('38864c11-85ca-44c6-9b89-c443f8916626', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('0c2f0947-040f-4bb5-b6bd-86b347baaddd', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('50185cf0-8579-429d-b708-4905e619a3cc', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ecfff392-a70b-45dd-b1f3-473379baee3d', 'f8e9d785-98f6-4c0e-a02a-7632171d6f58', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('3b334905-82a2-4234-bf34-91f4ff57405b', 'f72eedb4-94fb-43e5-a762-902858228fae', 'veteran_exodus', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('543a4ee1-9e6e-404e-a09f-a0b479979d66', 'f72eedb4-94fb-43e5-a762-902858228fae', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('0cd44faa-a881-49f7-ab5d-347fc4724677', 'f72eedb4-94fb-43e5-a762-902858228fae', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('6ca7e94d-096d-4a54-a5b5-7877f470fc08', 'f72eedb4-94fb-43e5-a762-902858228fae', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('907ae786-b278-47b5-92a6-56a0b9d5e2b8', 'f72eedb4-94fb-43e5-a762-902858228fae', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ef1a1b39-f838-49c9-b63f-1ad007393ef3', 'f72eedb4-94fb-43e5-a762-902858228fae', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('dbb33460-f5c5-4930-9d77-ce599474fae0', 'f72eedb4-94fb-43e5-a762-902858228fae', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('89a84846-c78e-415c-a381-0b6332e41b95', 'f72eedb4-94fb-43e5-a762-902858228fae', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('6ece00da-ce48-4d11-8a00-71511f108248', '034e8810-cb90-4434-9324-07330aba00ad', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('e3732960-f182-4e87-b868-e3d314254eb6', '034e8810-cb90-4434-9324-07330aba00ad', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('fb820d06-dfdc-4940-a0b8-2ce09c2fb61a', '034e8810-cb90-4434-9324-07330aba00ad', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('24ebb815-5cc2-469b-af8b-624b7fd45a82', '034e8810-cb90-4434-9324-07330aba00ad', 'franchise_drift', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('9cfd031b-1ebc-4e22-b9a8-4f2bf0f89554', '034e8810-cb90-4434-9324-07330aba00ad', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('bf11fd02-1605-413c-96ac-940d12730489', '034e8810-cb90-4434-9324-07330aba00ad', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('97136adc-b2f3-4f3b-8a2d-cda02d2800c2', '034e8810-cb90-4434-9324-07330aba00ad', 'team_genre_fit', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('8584f9e9-c6af-4e95-a638-5a78cf3b9dc2', '034e8810-cb90-4434-9324-07330aba00ad', 'public_sentiment', 9, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('5a637dd6-d22e-4b8f-ab58-bbff2d746888', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ae31cf74-7ce8-47a4-97e5-df71fc55e794', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('3009fb73-bca4-4281-abc5-18aaeb370769', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('b2510c45-a85e-4225-a698-98cf9daad8ae', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('046777cd-fd5b-4690-b7a9-35c66441b8e1', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('8c2b5726-1d4a-486c-9530-8a0601518101', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ebfb494b-0dd7-4bcd-894a-c79edf2173ff', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('36863bca-506f-4722-b120-b40087a87d52', 'e2f52ebd-cac1-4f44-b791-df464d072b7c', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('575d7d86-b507-4d25-bd71-7e55b451acd6', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('a8674a20-78bc-4747-ac8b-da0535511488', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('0bee4d03-6637-4405-bf23-e179e3565ae8', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('e05c3b31-5946-4eb1-b633-a414ee7770a5', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('171fab93-71a8-4e35-958b-86a2ae4ff7d1', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ce66d839-0589-43d7-8901-4b5913b2c78e', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('bf315cd1-a0d6-4e93-9086-1c4e3709874a', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'team_genre_fit', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('a64910a3-3207-403a-bab1-f0ddd0ca8cb5', 'f77b9613-3536-4bdd-9303-0dabd6157137', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('b56aa2e8-3f4a-438f-9784-44ffe6e52089', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'veteran_exodus', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ac1d91f4-6d1d-4128-8d20-21503daa0717', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('3cb391eb-1b14-40d0-bcc9-56cea921928d', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('2ddcfddd-77cc-43aa-966d-aab74a469149', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('5e419035-b7ee-4556-af30-5fec66a57e19', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('8d7c8ee0-7d1e-4d1e-b413-1250aa4cb028', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'audience_stance', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('edcc648c-8661-40bf-a00a-c24914bae9b7', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('5bfe9d05-e1b3-4994-a8b5-661609722af9', '389bf4b8-fb43-4de3-bcd0-76b31d737584', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('c9a0378b-da92-4447-a3bf-e782c287fa6b', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('3a229010-8e44-4162-a27c-683ea9d2ad11', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('99228bfe-f360-4881-b9c8-7edfe379c4f1', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('3a5c066a-17f1-4ce4-a97b-596f4fc0cdfb', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('a2ac76ef-c2a4-4054-b878-a25ab775e8c1', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'messaging_over_story', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('c5a85b3d-654e-432a-9a80-f6c62a3c05b9', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'audience_stance', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('c46866d1-598d-42a6-85ec-2cc0a295cd1b', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('3c496e6f-73f7-4049-963b-99798c76137e', 'f9709cca-c7e7-4fc3-aa1f-f08243df3868', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb}'),
	('ee129eb3-7f95-42e3-8c79-d2a78cfab47b', 'f7dd8951-8173-482a-980e-77f79129eae7', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('db35abd2-f93d-46e7-9ccc-6ea825027ce3', 'f7dd8951-8173-482a-980e-77f79129eae7', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('91c1229d-38ae-4e6d-acfd-1200c5a84978', 'f7dd8951-8173-482a-980e-77f79129eae7', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3f858b34-0a20-4114-81d3-65ea7aed3e5d', 'f7dd8951-8173-482a-980e-77f79129eae7', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('6ef19e96-9ad9-42c5-9e34-fe251519ce36', 'f7dd8951-8173-482a-980e-77f79129eae7', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('d958f216-4dc8-4ec9-a745-9ce8a96e55ba', 'f7dd8951-8173-482a-980e-77f79129eae7', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('671545a4-3f67-4834-880c-90d59dea519c', 'f7dd8951-8173-482a-980e-77f79129eae7', 'team_genre_fit', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('65e136f4-2071-433c-b359-8751c006d72a', 'f7dd8951-8173-482a-980e-77f79129eae7', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('812140f9-ca43-4cea-a6fb-62e4667b5110', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('793a1b1b-0043-4209-ad5c-6c97e0928b9b', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('c65322e9-eacb-4dac-94f1-6d0607560b70', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('d913f781-e25c-4447-b284-80e159b94416', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('d9da5c3f-c8d3-4d52-b512-bca111577874', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('74dbc228-a017-4c80-b342-b038c78ed863', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('6993830e-74bc-45eb-a662-3b7a5fdae5b0', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2700ee08-c39a-4861-8c05-1cfb26a7a661', 'f3759df6-6784-42cf-a4b3-bb758e94e1a7', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('6c66751f-60c4-4695-a402-9321c9e9401e', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('11f2ba29-72ab-4215-b676-187905621d87', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('62504b6f-41d5-4202-b20c-69148e53c377', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('8e22505c-09f3-4015-936f-f3b6be504eea', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('67387562-0477-4105-88dd-8102617b8ded', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('6dbd281b-8ea8-4048-9f32-ae4a7a5bef91', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('ecd9501c-1b30-4f1d-8398-9b91a6518a61', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('729ec8e6-76fb-4493-9376-b96b41902d13', '6e79b1ce-6e2f-40ac-a35e-de3d636d9979', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3b85ea69-2341-47c4-9a8f-a5ce6955a3cc', 'bb17599b-5db2-4585-a304-293422075c1c', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('1a416d15-f93a-4023-8931-f1f4f1761cdd', 'bb17599b-5db2-4585-a304-293422075c1c', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('b2b46639-e853-4576-ac4d-2e45a4f15a21', 'bb17599b-5db2-4585-a304-293422075c1c', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('0d07c96c-1b08-4379-a67d-5ed556c04253', 'bb17599b-5db2-4585-a304-293422075c1c', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3428a9d6-9edf-4bd9-9966-ffb5093b663f', 'bb17599b-5db2-4585-a304-293422075c1c', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('f59f6b3c-24c7-4f22-956d-31d749a281e8', 'bb17599b-5db2-4585-a304-293422075c1c', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('8b9923dc-527b-46f0-b2d3-b804b5c4f27d', 'bb17599b-5db2-4585-a304-293422075c1c', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('edb30f33-395c-4900-8be8-069f7cc37537', 'bb17599b-5db2-4585-a304-293422075c1c', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('b7ce8d6d-751b-44ea-8a15-9e601bae284f', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('c5003c29-180b-4fc4-aeea-9d5e1f838b39', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('955fd188-a5a1-45b7-b726-756d780a652f', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('805790bc-9150-4396-b436-3927ab877185', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2ae8ac19-44a6-476d-aee3-ff118b34fce6', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('8e7c41d5-eda3-4db9-a1da-17d63671900e', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('9f15197e-cc9a-4d92-881a-d0f6d4453cd0', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('e20c6af1-87ee-4294-b915-0d7e3401d777', '57d56a73-01e8-4f6d-8e9b-8fd8d9acd345', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('b6f6ff45-badd-48f2-8185-6383addb5d25', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('6d40957d-dd15-4c72-bc23-2470959052e4', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'dev_turmoil', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('ecac94eb-8761-4237-a84b-30efce8d0003', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3373305e-a2f9-4ee9-bcab-2d72572be612', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'franchise_drift', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('9f627a20-4ea4-414f-999c-e434ee7405b4', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('7f1932c1-5c7e-4e7f-83ce-78542de1e95c', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('c41d69b1-cae0-4e8e-aaeb-7527603082ab', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('bb99ea14-9f2f-437a-9db8-0f1b451b7acb', 'cac7d3f3-e100-49b3-9544-92024e1e7c30', 'public_sentiment', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3f18c1b0-a114-4a32-9bdd-6a7463a537ce', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('d1367c3a-a466-48cb-96f9-373007e60e30', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('41aa4dde-6ee8-4c64-9819-1a0d716aa6af', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('efb47702-30e5-465c-9514-b8706e90d333', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('c5727a83-b37e-4529-ae90-20eae922f015', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('108d7f65-7c5c-414a-87c8-187b27436fd3', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2e4e58f4-7111-4bee-9e54-5b864cd484ae', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('7133ae0b-d46f-4bc5-bc62-0c99b6395931', '7c76e72c-ad2d-408c-86bc-2f82817b45eb', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('84a020e5-eeda-4eeb-a377-18e01cca4ee1', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('eaa8828f-6457-414b-a42b-869ac8334fb5', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('1e6156ef-a3a4-44c9-86bd-b9f28b456945', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('7a04b786-b76f-4620-aef4-775c850fe5b0', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('08e48811-b45a-4f9d-90fb-248f46439388', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('4a9ae61f-a560-4a16-8d98-c13ebe7273d3', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('e2c7e339-26d3-43cc-9086-571a3555aeac', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('40c9506c-5378-49b4-bb38-3593f0852c5c', 'cd6d5930-ab22-48a2-961a-5843289c1bdb', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('4a15ce03-f0b5-412d-a447-49cd46c27fdf', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2105613a-9595-457d-b4f4-6b818c914534', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('50d065e8-1683-4e16-b621-ee4a20eaa978', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('4c5dab5a-e85e-4f63-a438-05c9cffd692e', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('87e226e5-f706-4785-9935-f79ce6797393', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('558763fd-4cc3-4221-aea4-1c0bfc8eb566', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('32672760-f229-4b79-a009-f7bef2f6a051', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3e088060-b406-484f-a359-29007479468c', '7d7d12a2-707c-4164-9473-4e15df60f1bb', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('0cfc0111-32a1-4040-8b41-ed95b1458216', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('b3c64422-fd81-42b9-a398-5fb7f9dd455c', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('a36c586f-0da5-4698-ba40-713b934786c2', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3c2913ce-d566-4fe4-9104-c9d6c8a6935f', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('9e962cee-939c-4d78-80aa-f9ff60683579', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('612e85ff-dcea-40b5-a87e-49e2bc7ed8c5', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('cd56f4cf-3d6a-4be3-9ae2-64e29fbe5a19', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('032ca008-f9a6-450b-bb6c-f199ac36c5eb', '5e27ce33-5a66-4992-9ede-d91585b2e705', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2af0c80d-0ac5-4790-814e-ccc1cbd1335c', '05c29234-fae4-4983-beca-7f100dfe43d2', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('42d7c845-cae2-4b80-bb69-e87ad6db16b3', '05c29234-fae4-4983-beca-7f100dfe43d2', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('e64180b6-c0df-43e8-9c09-95148243fd87', '05c29234-fae4-4983-beca-7f100dfe43d2', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2a0f9d22-147b-4594-8f68-f1f8e6a31c81', '05c29234-fae4-4983-beca-7f100dfe43d2', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('39d7a1d0-fe50-4555-856d-b918e457c78f', '05c29234-fae4-4983-beca-7f100dfe43d2', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('14cf4000-7ee6-4d00-9110-1e3747ab2139', '05c29234-fae4-4983-beca-7f100dfe43d2', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('bf1d6e7c-861b-4d38-acf9-ef8684d8706b', '05c29234-fae4-4983-beca-7f100dfe43d2', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('742046ea-14d3-4a67-91c3-48774c580d34', '05c29234-fae4-4983-beca-7f100dfe43d2', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('1aa5998b-ba12-4fab-94eb-02e32c2c61f2', '8172946f-5462-4632-a948-4f4fc4abde98', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('6a8ed443-a3d5-460b-a4b8-9dd5d944bc3c', '8172946f-5462-4632-a948-4f4fc4abde98', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('1e2a3baa-70f1-4b20-9177-863312a518d9', '8172946f-5462-4632-a948-4f4fc4abde98', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('f1234804-58c0-4483-b57d-81144403d049', '8172946f-5462-4632-a948-4f4fc4abde98', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('90aa2fd5-c4df-4ebf-8385-bde9e6fe4bd0', '8172946f-5462-4632-a948-4f4fc4abde98', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('3695ccfb-a3e5-4c67-8043-ff825e5b26ab', '8172946f-5462-4632-a948-4f4fc4abde98', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('24e6e004-46cb-463c-a55d-4a471ef023b6', '8172946f-5462-4632-a948-4f4fc4abde98', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('46d65d6d-1e53-4128-9292-5e1639eb19a8', '8172946f-5462-4632-a948-4f4fc4abde98', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('8c936801-a670-4c14-83af-78cbb19cd322', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'veteran_exodus', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('c30c52f2-1270-436e-b8e9-ec0395ec0d03', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'dev_turmoil', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('2ea74f0b-ea9c-4bf3-b894-a0342770c84e', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('ec5838a1-fd76-4e13-805d-12d7657fa0ce', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('ee47e6d8-550e-49fa-9473-5cc85c2b43c3', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('0ace34dc-74b8-4403-935c-ee6040b5eafc', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'audience_stance', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('7a076a49-616b-4e66-b272-81129ce1843f', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('872460d2-1e7d-435e-9af1-7a4f118042fe', 'a95408fa-9dce-4727-9635-d6e64b6bf7ac', 'public_sentiment', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{68666219-2e5e-44cd-94dc-f6665b512d91}'),
	('5ad989c6-d7d2-4f76-9fa5-37e79f0b3b70', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('cd0a7437-c7ea-4e5e-a202-dbda395b7833', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('98fbdaa0-a750-4eb4-9cf0-483eed3a161e', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}');
INSERT INTO public.signal_scores VALUES
	('195fc55f-417f-4f9f-ba14-d5439d508bb1', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('fa3ca03e-2865-43ce-8b66-17c62e314380', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('c50260d6-81b5-4236-9986-89f7663279de', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('9c38eeec-a88a-42a0-881a-ae792d82d911', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('818243a7-e1d3-4ec9-bcf9-ca06f68fe636', '2b2a07dc-63de-4468-8cd5-019b9b0bb2fb', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('cfb402ef-daed-4ea1-b961-7ed9d9a3fd38', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('a9d9fbd6-72ad-4a34-a324-f3c5f6a0100e', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('57af2c70-06c3-4fdc-aad0-9654fae0fe4d', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('9670b045-9c48-404b-87f0-e4a87242537f', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('8bfc47bf-e460-456e-8ed1-1356fc5caf0f', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('6f492eba-506c-423a-a020-c565e3dfbc82', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('cabbd820-f818-44ca-8d6a-4f92e8b3568d', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('4abdb39e-63f3-4eff-b3a2-375c0b369b84', 'cb938708-48ae-44e7-96ec-d2b27f0e859d', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('cfbaa722-c090-4f58-ae05-10f6987a8810', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('ab0df1ce-66a1-4982-9895-10d242ea8047', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('0c580784-f7d0-4c27-85aa-95a04735bfb2', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('cda93490-6918-4787-b118-da4b629bf8ef', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('e56a68b7-9273-4cd5-b42d-3aa94c4b403a', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('75a646b3-648b-4ded-afa2-3b68b2cfa024', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('dbb8e34a-f2bf-422a-862d-be3ff415b7cd', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('5d25ba32-f76d-4316-8e3e-12c4a26caf64', '432ab823-6720-495b-91a2-9ef7f5e0de07', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('11e28f9c-9d41-475b-8871-ecb10ce5de6b', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'veteran_exodus', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('b8e6ceeb-b793-41ad-b93f-cb838b43c8cd', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('33650476-1178-4340-bc0c-c85cbf5a6554', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('5dbfd95c-b814-4ef4-93c4-45c303936260', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('6d224f80-72c1-4cd4-94c0-e6bfff2e48e0', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('5219db7b-7814-4e86-adf3-bdca7fdf2303', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('6f612403-7efc-427f-9383-cf67cae6b444', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('1edfb847-e83a-426c-b9f8-31bba294781d', '334aaae4-344f-403a-a0ff-f6ac7eef2134', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('49ed4e13-598d-4797-8568-286130ac1ead', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('06156ee8-4285-420b-8ac8-2cab596ed463', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('096ad014-6abc-4aa1-9ac8-667c96f23867', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('a188d0ec-575a-4bf8-b320-a6018d7edfbc', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('b826ad82-1565-4119-ae13-cc2c04e04e67', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('0032ab4a-05f4-4fe6-b6e5-f6144fb53860', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('fd1d6910-ad6f-4177-88d4-6e139411c12a', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('b2285890-c16c-458c-9186-9ef9cc2e7bb5', 'c35a0dda-9b30-4cb8-bd47-68832b3baa34', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('5367f636-4500-4a2c-9c1d-1ddb174eccb3', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('d17e8b31-f29e-4089-aecc-3f32900dba96', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('4041699a-65a2-49a2-8479-412b23e5be1e', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('abe78912-3aad-4122-b6e5-dc1c4665e2cf', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('43cd339f-e7d1-4564-88b2-46d705f02bf5', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('3f38e80c-c044-4387-90ea-e73126166622', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('e7492a92-6bac-4b59-8002-f1075691ddeb', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('7bfb3ecf-4d0b-4bbb-92c6-1c0efaf06b39', '9538600a-8eff-429d-8d0c-02c6b6058b75', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('b40f1d46-9580-4d09-99ad-40a0bf734233', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'veteran_exodus', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('6cbd858f-4fe9-41a6-b304-1ad861a60205', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'dev_turmoil', 8, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('027413d7-3485-4413-acc5-5a2e69d2072a', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('27ccf7cb-4e30-4f13-b47e-dfe883644da2', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('f2ba8927-70bf-43e1-8c46-58d7242d7faa', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'messaging_over_story', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('f627ec79-250e-4462-b1c5-17ff7c1e5a73', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('e0733bbb-414e-448e-86b7-0a462b5946d8', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'team_genre_fit', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('766eedb7-869d-41f6-9048-7024765e9ae4', 'f926e97b-be3c-41fc-bf9b-3bfebfa48246', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{2107d776-ff4a-4326-aed8-259db779920d}'),
	('fd75ddab-3fbc-4833-9e25-76152a2e90eb', '63916754-76b0-44fb-931d-f09d8a04bf66', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('dfedbd46-50c0-4506-bc4d-205fcc8e24e9', '63916754-76b0-44fb-931d-f09d8a04bf66', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('75c6db94-3c2d-40d7-980f-ac770d8c7fd8', '63916754-76b0-44fb-931d-f09d8a04bf66', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('579a3c79-fe9c-4522-947c-93bbd0982bd6', '63916754-76b0-44fb-931d-f09d8a04bf66', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('9e98b203-b977-4b39-b7ee-2ca905097fea', '63916754-76b0-44fb-931d-f09d8a04bf66', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('aa1f630e-1f60-4a81-8bc2-b168131f49ba', '63916754-76b0-44fb-931d-f09d8a04bf66', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('386859c1-03de-417b-b32a-037ce3c88583', '63916754-76b0-44fb-931d-f09d8a04bf66', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('88dc1f79-5ea1-4742-bafc-d987018a4a5e', '63916754-76b0-44fb-931d-f09d8a04bf66', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('91f6f917-aeb7-4a65-98fe-541c5ab2de9b', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('ae2f756e-5ad1-4fcb-8860-1ade8303cda5', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'dev_turmoil', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('616a5cc8-f9c6-4bd1-a1a8-898eb86b3c38', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('f47e7fe0-835c-488f-8469-76f4b5b3b8f1', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('69b299a9-233d-4479-afd7-0ccd5a167f24', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('1df8f74d-d7aa-4943-91e7-16904c4d9e0f', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('460182e0-b4cf-4afd-ab67-2fada19fa0ff', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('58746527-2c8e-4485-ba83-c24bd98fd7ee', '3b8f4cc0-4c5f-4f92-88ae-c1132082feb5', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('dc5dfe70-7b96-4b73-8ae6-128a7e249cdf', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'veteran_exodus', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('c4b5aaa7-5ce5-484d-8414-98e0f465e3b7', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'dev_turmoil', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('7af1170d-ac6c-4b5f-88de-845ac80fca4f', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('5b00501b-e131-4059-9d74-6374c8e92622', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('72b25482-5bcd-46a0-b7f7-902f3e16c271', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('7fdb4673-18da-4d90-af7d-fd89f71ec930', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('d92cea01-f336-454a-8f7e-b1f66b3ec5e1', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('f1967280-1d0a-4bc6-991a-2e3ab9f56999', '7d69ccbf-5d51-448c-96eb-bba8536aefd4', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('304b7f17-6118-4ac4-b827-3a500e840f7f', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('229f2848-883d-456a-9925-233dec55d749', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('0056126d-8ecb-48e7-8706-f4381c4c7673', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('b7feeeb3-b4f2-4f20-98f8-0af8583f9e36', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('c2cba84d-277e-4cba-b57e-c283ed819d39', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('ab5a09c6-5b0d-44e8-90ff-4077b4d4aeaa', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('6d57f6e6-edcb-4092-821e-3001b875e21f', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('9a838619-0871-43ef-a22b-12220132b32e', '7a8878ce-f0d2-4a24-bc69-c970c256dd52', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('40ee6af3-1703-4cfc-acd0-ceec321b9387', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('6976b11a-8cc4-415d-999c-4379d78d6f2f', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('528f614d-08d0-4df5-9ac4-aead06858ce2', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('220b98b2-9d4c-4d5a-8782-fa7e8eebe417', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('e2fdb803-0c3e-480c-bf1a-69ccef8cc275', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('1e654326-7958-4ec4-bc56-ec4ee5ea6216', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('69282272-b0ab-4393-a754-1a317759d1e3', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'team_genre_fit', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('e268732d-5fd3-4bc8-a5bc-ac0ca367a1db', '5dfb6edc-e547-4425-8a32-9f47aca41906', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('e07cf0e4-4759-4823-b532-3a7184922b89', 'ffcc475c-5caa-482b-a70a-069a17036328', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('38540e86-cf4a-47b1-bd1c-1fa6726b9ffb', 'ffcc475c-5caa-482b-a70a-069a17036328', 'dev_turmoil', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('ac6eef20-d83e-495e-bce1-9793464f18ce', 'ffcc475c-5caa-482b-a70a-069a17036328', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('40b763a3-2acc-4123-9c2a-74d5bd9ad204', 'ffcc475c-5caa-482b-a70a-069a17036328', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('19e391e0-038b-482e-b2a6-dcf71bb815fd', 'ffcc475c-5caa-482b-a70a-069a17036328', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('154eeb16-6e34-4126-a86e-b22c239dde4d', 'ffcc475c-5caa-482b-a70a-069a17036328', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('2d6bbbc3-f42e-4f13-bfed-287f63f6a6f1', 'ffcc475c-5caa-482b-a70a-069a17036328', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('f76dfa78-cf7a-475d-bfb6-ee29ba204caf', 'ffcc475c-5caa-482b-a70a-069a17036328', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('da16eedf-92c1-4e64-b8b1-554c951d501e', '8562b758-5f03-4328-bc20-5847f517d115', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('f456028d-7581-4c4e-86f2-76d9e7036569', '8562b758-5f03-4328-bc20-5847f517d115', 'dev_turmoil', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('cc57ad65-7d04-41cc-ba48-801f9cdcea18', '8562b758-5f03-4328-bc20-5847f517d115', 'publisher_interference', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('02f69f8f-ca65-46be-a680-7bf30ac9f2aa', '8562b758-5f03-4328-bc20-5847f517d115', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('e9c316ef-125a-4206-9179-10a533914247', '8562b758-5f03-4328-bc20-5847f517d115', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('73454fdd-5901-4472-a82f-c5ba8de4d4f8', '8562b758-5f03-4328-bc20-5847f517d115', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('bf751e91-4c7e-43a5-9b69-6348b98c1534', '8562b758-5f03-4328-bc20-5847f517d115', 'team_genre_fit', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('f71af726-3f62-4d2e-b056-a185d5d902f4', '8562b758-5f03-4328-bc20-5847f517d115', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('67673379-e3f8-453a-b155-3268bfc95b5a', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'veteran_exodus', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('5fff90b4-166f-434f-9074-f26e0eefdbde', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'dev_turmoil', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('0aa0fec0-fd55-4b53-bce9-c365defb185c', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'publisher_interference', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('9ad1fdbb-2c7c-48e9-b03d-a10b29e2b027', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'franchise_drift', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('a6226304-24fe-4ca3-be8f-2e787151fb83', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('e42c1902-ed84-43b5-8cd1-51638e66e93f', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('8bab3594-a8d2-4c3d-ae8a-ca91d21040ff', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'team_genre_fit', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('4f3c8781-268a-4973-9580-d8607cfde33c', '8dd51fd4-33fc-453d-9a3b-d4fd58fd31f3', 'public_sentiment', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('c6118114-0ed5-41fa-bd1a-9268b375ce7d', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'veteran_exodus', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('fe54ce60-ce9e-47de-84fa-825ee7da905b', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'dev_turmoil', 7, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('2a691df4-74aa-4184-b03a-c5773ba31911', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('f957376e-0d0a-42f5-bb5a-48fdec7b3d18', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('8cf61b14-5554-4033-a5e4-3835c4cbb01d', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('ab9c5219-2329-4a82-a587-27c4d1830db4', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('e7648b7b-fe02-499d-a34d-0ff6247e95c9', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('25efd90b-e0f4-4859-b389-eef87a4bbd96', 'f82d769f-8dbb-4b43-96b2-b3d0235adbf6', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{ab37f427-8fe6-4cbe-9bca-6dd3c4670b65}'),
	('043f260f-a282-47c5-9e14-19ae5cfc48eb', '868276e5-4e5a-4574-adc0-415b38000f04', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('2258269c-0dc9-4643-9942-2ad166a88a3a', '868276e5-4e5a-4574-adc0-415b38000f04', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('001db31c-0784-4ef5-a21e-3f0cb6e2190f', '868276e5-4e5a-4574-adc0-415b38000f04', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('5cf803f1-725e-47e1-b59c-084936d200c0', '868276e5-4e5a-4574-adc0-415b38000f04', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7fb74d46-f7c0-4527-bac2-361b920219c5', '868276e5-4e5a-4574-adc0-415b38000f04', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('596817db-0caf-47bc-96b3-cc9843ef09e6', '868276e5-4e5a-4574-adc0-415b38000f04', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('347cb63d-d222-45aa-90a3-8c42a43453ae', '868276e5-4e5a-4574-adc0-415b38000f04', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('a26b7d9b-9e6c-4ae5-8adb-176222282dd2', '868276e5-4e5a-4574-adc0-415b38000f04', 'public_sentiment', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('e91528c1-0eec-4b3e-8b52-8808aed76a1f', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('ac7e6af8-3bce-47df-a35d-0293ad29f6b9', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('35588308-ab2a-47c7-826a-ae1293201dd0', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('5cc3f5fa-1e5d-40b2-9e8d-e7786963c3c5', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('71f4a50e-1d2f-47f3-8e8e-d5d3f633575f', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('2c8c6e10-af98-4fa3-a56e-db2237fc0fa7', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7d3f7e4b-ad40-4d5d-9f2c-b25df09fce75', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('adf9fb73-0d06-4ddf-b912-ad88174b5f48', '4d793b13-0113-4fa3-970d-2a23a54f2de5', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('5f6049d6-b08b-4ea5-8572-0e4ef8b4207a', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('27c75fcb-1f03-473d-a5f3-06cc91191895', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('e5e4e41b-fa52-4a55-bbbb-cebaa9ce275c', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('bf816c7f-bc9e-4fcf-a543-e754e4d2a0df', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('c08b776f-2b8f-42e7-8b84-bca4e21a8b3d', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('c3c3766f-0194-494e-808c-923f20d640a5', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('307a198c-8387-4862-863d-45d1f6e28934', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'team_genre_fit', 6, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('31114921-1926-4c40-b63c-4150691a9128', '7cdb8a23-7f60-4ca7-8f70-c98a4c1ff915', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7449c7da-89d3-4c6c-b9ee-bfbe97309ae8', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('91f041a9-9c7f-4a8b-a1d6-97fb39f19669', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('8ebca043-d99e-4a09-be89-c53e1363dc57', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('3f7f1d00-f282-4a8e-aac7-2b4a7933861d', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('a16c5e5a-b601-490a-9a09-2f310bfd3b4c', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7a38640f-e041-4693-bc95-ea8edbd4a1e0', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('93ad25f6-d649-45a4-ad2c-4d67496e3d2f', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('3dd5df84-26fe-494e-aa6a-ad449b1d69d3', 'bb616be1-c75a-4a14-8a2f-8a00310d1bbb', 'public_sentiment', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('5198daf8-6502-4fbb-9bb6-ce23759a0a63', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('b401678f-a450-45c9-8612-2f97f6ff1b94', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('5e34e81d-6633-493f-9a56-d2d6ccd016f7', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('ba2a4543-b9b1-464d-8012-2958b020435f', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'franchise_drift', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('6f66a575-1ac8-4416-87a1-b612f5b4696c', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('257a8453-23ea-476d-9cfe-d3f7b09417e4', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('603e616a-5a44-4ea4-bd7c-30fbad3a8122', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'team_genre_fit', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('b58be96d-7ebf-4fad-9922-640ac5c4be2e', '1069b6d9-c07c-4948-9336-bbaae977fadf', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('087f0512-ea32-47de-a960-88287c3481f2', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'veteran_exodus', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('11981efe-dfb0-4d40-8954-3da41ca4e4c1', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'dev_turmoil', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('23013763-09c7-4e02-add7-c2fd9ea62214', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'publisher_interference', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('0c55e84a-6193-4337-aa0c-4ad0e5100f6b', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('8fc22661-f6fc-4055-9ef8-564310531bd5', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('062f83e4-fd9c-4352-b5aa-8aacd53c82c4', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('88c014a6-77b1-496c-993a-d0ebbd64e7ed', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('9f5d1ae4-41ea-4250-8ae8-ecf28a13330f', '3c4508ff-caf8-4ec0-8d87-b3d2047a38d5', 'public_sentiment', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('a36e2a25-cdb1-4ab6-a850-0885334133f3', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('bc7292df-948c-4d35-94b4-c828735928b2', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'dev_turmoil', 3, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('c9878546-be0c-4aa4-840e-16cb4d5e4f2c', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('765ce618-24f5-4e8b-afc7-9ec1fad4ff39', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'franchise_drift', 5, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('d7130cb6-d6df-48af-9814-2f9285d794d3', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7a6ca257-b757-45d1-ad8a-1f26580b271b', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('c055b9b5-f5bd-4bb7-a675-7018e51cf292', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'team_genre_fit', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('924eb68b-78db-4075-8a23-d900581550f8', '8a891bf8-ca5c-4909-adf5-adb55c466405', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('d17f7b43-49af-4108-b9f3-7fcd42ffb623', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'veteran_exodus', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('56f0be7f-566c-48c8-9245-21d53b6762a8', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('a63df2d0-b4e0-4c91-b0b6-64046cbf986a', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7b825cf0-1dc0-413e-a15a-827afe6702a6', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'franchise_drift', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('0edcbd21-d532-4f9f-8a3d-1f3d80b1a4de', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'messaging_over_story', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('f372dbe6-89fd-48e1-a0c8-2073ecd141f6', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'audience_stance', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('c31f025a-1ecb-45f5-bb75-8073c0def1e7', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('e301d841-ca2c-49ab-906d-63982c43d2d4', 'cae58698-00d3-40f9-b520-b3dd1d286d11', 'public_sentiment', 4, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('ea462c8b-f7bb-4649-9a23-cb48c58c80e6', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'veteran_exodus', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('b19a27e0-072e-49aa-8ef7-eee435c322f6', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'dev_turmoil', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('4627e79b-6c6f-48c2-88f9-85ad84611832', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'publisher_interference', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('79ae8920-b41c-4d65-ab34-da6d1c7c3275', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'franchise_drift', 1, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('b9be5642-d938-455a-8389-6b094f177ef8', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'messaging_over_story', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('7128f191-c992-467d-b48d-306ac656dfdc', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'audience_stance', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('c6ad017d-be6b-49f7-85b3-8c502be373b5', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'team_genre_fit', 0, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}'),
	('ace45589-96f6-4374-9fd9-b0fd3053d613', '388df809-d2d4-44c2-8f2c-e0da5f7d216e', 'public_sentiment', 2, 'Hand-entered from the case file. The case file did not split this number into its own reason.', '{810511a9-1cf6-499e-a67f-2e0fedd0b693}');


--
-- Data for Name: sources; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sources VALUES
	('6e17fa49-9546-4bdf-8ef6-c050dd5502b0', NULL, 'GGMetric case file', 'Case file 01 · BioWare', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8', NULL, 'GGMetric case file', 'Case file 02 · The Coalition', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('acd8af95-2944-45bd-a718-2761f2717a75', NULL, 'Game World Observer', 'Sales figures compiled from publisher and developer statements', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2d8490e5-b5fa-444c-8adc-2c1c14c79004', NULL, 'Bloomberg via Insider Gaming', 'BioWare headcount', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7dc84b52-fc55-4727-99aa-fb2fe59d429d', NULL, 'EA', 'January 2025 preliminary results (Veilguard figures)', '2025-01-01 00:00:00-06', '2026-12-01 16:27:16.418807-06', 'ir'),
	('6fd666ee-ff9f-46f7-b417-438171561b1d', NULL, 'EA', 'July 2025 Anthem shutdown announcement', '2025-07-01 00:00:00-05', '2026-12-01 16:27:16.418807-06', 'ir'),
	('38bbf406-1257-4e0b-a59a-1db275ba51ee', NULL, 'Metacritic', 'Approximate Metacritic averages cited by the BioWare case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('88b9c72a-6403-4d02-ba1e-c8dc4e679c9b', NULL, 'Vandal', 'Metacritic scores compiled by Vandal (October 2026)', '2026-10-01 00:00:00-05', '2026-12-01 16:27:16.418807-06', 'news'),
	('08bd91c4-7d55-4d71-a178-70f8c35e8d19', NULL, 'SteamDB via Notebookcheck', 'Steam launch peaks cited by the Coalition case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('858abc8c-a4e5-4eda-88c5-ef863fe6498b', NULL, 'Wikipedia', 'Studio history cited by the Coalition case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b91c70b4-459e-48e7-96c0-33d5123d2282', NULL, 'TrueAchievements', 'Studio history cited by the Coalition case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('51337c90-5572-437d-ab0f-1ca4e97dfda2', NULL, 'God is a Geek', '2026 Xbox layoffs cited by the Coalition case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d57b4913-fd63-4c8c-91c5-d93e917fa1d2', NULL, 'Beebom', '2026 Xbox layoffs cited by the Coalition case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('a22aee3b-62b8-4929-a122-21c56bd13bfe', NULL, 'GGMetric case file', 'Case file 06 · Bungie', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9501dc32-9ed1-4208-b61c-53b06ecc88ad', NULL, 'Case file critic chart', 'Critic scores printed on the Bungie case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7b340bb7-2112-4246-b58a-0b6a189c0f7b', 'https://en.wikipedia.org/wiki/Bungie', 'Wikipedia', 'Wikipedia: Bungie', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5d3a528d-67cc-45c2-a36d-192c640ed1b9', 'https://www.geekwire.com/2025/longtime-bungie-ceo-pete-parsons-steps-down-after-more-than-two-decades-at-destiny-maker/', 'GeekWire', 'GeekWire: Longtime Bungie CEO Pete Parsons steps down', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('584903d8-89ca-448f-b0e6-1c0b881e4df7', 'https://www.pushsquare.com/news/2025/08/bungie-boss-pete-parsons-departs-as-sony-starts-to-take-control-of-flagging-dev', 'Push Square', 'Push Square: Bungie Boss Pete Parsons Departs as Sony Starts to Take Control', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5ae16c29-b5ea-4ce9-bb89-d3f9ac64fda1', 'https://pushsquare.com/news/2024/03/bungie-shuffles-marathon-leadership-as-fears-of-further-layoffs-loom', 'Push Square', 'Push Square: Bungie shuffles Marathon leadership', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d9efac72-ab99-4bb6-9f6b-d6cdb99a2b3c', 'https://www.gameinformer.com/2025/05/16/bungie-confirms-unauthorized-use-of-art-after-artist-claims-her-work-is-present', 'Game Informer', 'Game Informer: Bungie confirms unauthorized use of art in Marathon', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2bfd0438-de43-40a7-b5be-515d170520b3', 'https://hitmarker.net/news/bungie-resolves-marathon-art-plagiarism-controversy-with-independent-artist-1590093', 'Hitmarker', 'Hitmarker: Bungie resolves Marathon art plagiarism controversy', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('e007478d-f8d0-485a-960d-1f7952894de6', 'https://www.pushsquare.com/news/2025/12/bungies-marathon-locks-in-march-2026-release-date-on-ps5-priced-at-usd40', 'Push Square', 'Push Square: Marathon locks in March 2026 release date', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1db3b8f8-c860-436a-90e5-7e66710ab5b8', 'https://playday.one/2026/05/08/sony-issue-impairment-write-downs-for-bungie-now-totalling-765-million/', 'Playday', 'Playday: Sony impairment write-downs for Bungie total $765 million', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('17087a86-3c53-46f6-b869-c3c93fb513cb', 'https://gameinformer.com/2026/06/25/bungie-is-laying-off-most-of-the-destiny-2-development-team', 'Game Informer', 'Game Informer: Bungie is laying off most of the Destiny 2 development team', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('a9a1db15-af9d-48a5-846f-5b779f45f5b7', 'https://hitmarker.net/news/bungie-studio-head-justin-truman-has-stepped-down-as-292-staff-are-confirmed-cut-in-latest-layoff-round-1745635', 'Hitmarker', 'Hitmarker: Justin Truman steps down as 292 staff are cut', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4fcd1f4d-1346-45a7-b8d5-64c9c2544fdd', 'https://www.videogameschronicle.com/news/marathons-director-confirms-hes-quit-bungie-four-months-after-launch/', 'VGC', 'VGC: Marathon''s director confirms he''s quit Bungie', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4633891f-5bec-4739-87d8-ebec0f8e66a6', 'https://mp1st.com/news/bungie-promises-new-stories-and-games-in-the-destiny-franchise-plans-to-expand-marathon-into-a-deeper-survival-game', 'MP1st', 'MP1st: Bungie promises new stories and games in the Destiny franchise', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('593ea035-c3fd-4ef8-9fa9-6f96570a2a22', 'https://ingamenews.com/gaming-news/bungie-delays-marathon-symbiosis-update-and-shifts-away-from-seasonal-model/', 'In Game News', 'In Game News: Bungie delays Marathon Symbiosis update, shifts from seasonal model', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3c0f2325-17cb-4bba-8746-ab4a2aa8da85', 'https://notebookcheck.net/Sony-halves-Bungie-workforce-as-Destiny-2-ends-major-updates.1329609.0.html', 'Notebookcheck', 'Notebookcheck: Sony halves Bungie workforce as Destiny 2 ends major updates', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0030658c-d697-48cb-be36-3883312a3657', 'https://en.wikipedia.org/wiki/Halo_3', 'Wikipedia', 'Wikipedia: Halo 3', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f90e043c-76e0-4d08-921e-973ed93721d1', 'https://en.wikipedia.org/wiki/Halo_3:_ODST', 'Wikipedia', 'Wikipedia: Halo 3: ODST', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f6c94545-f627-4618-993a-6dd1d007f21d', 'https://en.wikipedia.org/wiki/Halo:_Reach', 'Wikipedia', 'Wikipedia: Halo: Reach', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bba4bc00-8b6c-4c01-a8e0-b1f5f28e9845', 'https://kotaku.com/the-messy-true-story-behind-the-making-of-destiny-1737556731', 'Kotaku', 'Kotaku: The Messy, True Story Behind The Making Of Destiny', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('a546dccf-108e-4ff0-96a8-bace11a39cf0', 'https://fortune.com/2014/09/17/maker-of-hit-video-game-halo-claims-another-success-maybe', 'Fortune', 'Fortune: Maker of hit video game Halo claims another success. Maybe.', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f3036751-68ca-4e39-bf2a-6452eb9d3ee9', 'https://www.engadget.com/2014-07-30-a-whole-lot-of-you-played-destinys-beta.html', 'Engadget', 'Engadget: A whole lot of you played Destiny''s beta', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f58fa92f-136f-451b-8a87-f6af24962d92', 'https://www.engadget.com/2014-04-16-halo-destiny-composer-odonnell-says-he-was-fired-without-caus.html', 'Engadget', 'Engadget: Halo, Destiny composer O''Donnell says he was fired ''without cause''', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('a1f1b9ed-26d1-4cb2-aff6-1020126347d5', 'https://opencritic.com/game/4139/view', 'OpenCritic', 'OpenCritic: Destiny 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('433e1474-3478-4b25-90c6-ff058dc4300a', 'https://mp1st.com/news/report-destiny-2-development-rebooted-in-early-2016-why-eververse-is-in-the-game-explained', 'MP1st', 'MP1st: Report: Destiny 2 Development Rebooted in Early 2016', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('303d07dc-ae7f-40ca-9d64-2ad441d0ac83', 'https://mein-mmo.de/en/destiny-2-launch-ps4-xbox-one-2017-gross,177420', 'Mein-MMO', 'Mein-MMO: Destiny 2 is the biggest launch on PS4 and Xbox One in 2017', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9dc14bcf-0595-4f54-a4aa-cb585566c586', 'https://en.wikipedia.org/wiki/Destiny_2', 'Wikipedia', 'Wikipedia: Destiny 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9a827718-0b7b-4fca-ae5f-db2577747977', 'https://en.wikipedia.org/wiki/Destiny_2:_Forsaken', 'Wikipedia', 'Wikipedia: Destiny 2: Forsaken', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c64ef2ff-7928-441f-a21a-cbda924474cc', 'https://opencritic.com/game/6388/destiny-2-forsaken', 'OpenCritic', 'OpenCritic: Destiny 2: Forsaken', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('37542342-9e74-48f9-8ab5-ffe8016b4fd6', 'https://www.pcgamer.com/au/bungie-splits-with-activision-keeps-control-of-destiny/', 'PC Gamer', 'PC Gamer: Bungie splits with Activision, keeps control of Destiny', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('169144cd-e113-4b94-b364-03c340ca885e', 'https://thegamepost.com/destiny-2-the-final-shape-highest-rated-expansion-franchise-history/', 'The Game Post', 'The Game Post: The Final Shape is the highest-rated expansion in franchise history', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2ba77238-0ce9-40dd-a6b5-63d6c23cea7b', 'https://en.wikipedia.org/wiki/Destiny_2:_The_Witch_Queen', 'Wikipedia', 'Wikipedia: Destiny 2: The Witch Queen', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9d9b1f20-5b33-4d6c-9523-de0166f623ad', 'https://opencritic.com/game/12451/view', 'OpenCritic', 'OpenCritic: Destiny 2: The Witch Queen', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2814bce6-d180-4d61-b0be-cabc4f64ea2c', 'https://www.destructoid.com/destiny-2s-edge-of-fate-disappoints-with-lowest-steam-player-count-for-an-expansion-launch/', 'Destructoid', 'Destructoid: Destiny 2''s Edge of Fate disappoints with lowest Steam player count for an expansion launch', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('770c7fb8-510e-4770-b811-491a66c40057', 'https://en.wikipedia.org/wiki/Destiny_2:_Lightfall', 'Wikipedia', 'Wikipedia: Destiny 2: Lightfall', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d5af0df4-41d6-4620-80e4-3165f9b75b50', 'https://opencritic.com/game/14173/14173', 'OpenCritic', 'OpenCritic: Destiny 2: Lightfall', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1a1d10d9-4854-4ba4-8d86-4aeec338be88', 'https://www.ggrecon.com/articles/bungie-lays-off-17-per-cent-of-its-workforce-cites-economic-concerns-and-lightfall-quality-miss/', 'GGRecon', 'GGRecon: Bungie lays off 17% of its workforce, cites economic concerns and Lightfall quality miss', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('cde9bf4d-b806-4f16-b9dc-7d131a7180a5', 'https://en.wikipedia.org/wiki/Destiny_2:_The_Final_Shape', 'Wikipedia', 'Wikipedia: Destiny 2: The Final Shape', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3fa99264-aa20-40a1-93db-54ef67a6b096', 'https://mp1st.com/news/report-marathon-and-destiny-2-expansion-delayed-as-layoffs-strike-developer-bungie', 'MP1st', 'MP1st: Report: Marathon and Destiny 2 Expansion Delayed as Layoffs Strike Bungie', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('e9dabb78-7858-4f62-943d-474824698f6e', 'https://www.techradar.com/gaming/consoles-pc/bungie-has-laid-off-220-employees-less-than-two-months-after-the-release-of-its-most-successful-destiny-2-expansion', 'TechRadar', 'TechRadar: Bungie has laid off 220 employees less than two months after its most successful Destiny 2 expansion', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('77197145-58bb-439d-9207-0b96acee3ed3', 'https://thegamepost.com/destiny-2-the-final-shape-highest-rated-expansion-franchise-history/', 'The Game Post', 'The Game Post: The Final Shape is the highest-rated expansion in franchise history', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b864edeb-b9d2-4c13-a609-101f0a86eaaf', 'https://en.wikipedia.org/wiki/Destiny_2:_The_Edge_of_Fate', 'Wikipedia', 'Wikipedia: Destiny 2: The Edge of Fate', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('32b71f6e-c027-491b-b997-531bc79ec471', 'https://opencritic.com/game/18783/game', 'OpenCritic', 'OpenCritic: Destiny 2: The Edge of Fate', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9eb42832-ef6d-4841-a9e1-4c03cd5aa343', 'https://thegamepost.com/destiny-2-edge-of-fate-overwhelmingly-negative-reviews-steam-ash-iron-backlash/', 'The Game Post', 'The Game Post: Edge of Fate tanks to Overwhelmingly Negative reviews on Steam', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2b1f908c-df9a-46f7-82d0-2416e28dcfcd', 'https://www.videogameschronicle.com/news/it-didnt-work-destiny-2-director-says-the-edge-of-fate-didnt-appeal-to-the-players-who-stayed-after-the-final-shape', 'VGC', 'VGC: ''It didn''t work'' - Destiny 2 director on The Edge of Fate', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4c7d68d3-98d3-49b0-b1fd-4210a0ba148e', 'https://opencritic.com/game/20182/marathon', 'OpenCritic', 'OpenCritic: Marathon', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('007bc795-a7c3-42ef-b66e-9cf50cf9c8c4', 'https://www.videogameschronicle.com/news/analytics-firm-estimates-that-marathon-has-sold-1-2-million-copies-but-says-only-19-are-on-ps5', 'VGC', 'VGC: Analytics firm estimates that Marathon has sold 1.2 million copies', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2db418ac-f74d-48c4-8aaf-86239f831abe', 'https://www.notebookcheck.net/Bungie-asks-sites-to-delay-Marathon-reviews-with-release-date-Steam-player-count-below-100K.1243596.0.html', 'Notebookcheck', 'Notebookcheck: Bungie asks sites to delay Marathon reviews; Steam player count below 100K', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('cf170661-ab7c-4775-a8c8-4a7206d6a656', 'https://esports.gg/news/marathon/bungies-marathon-delayed-indefinitely/', 'esports.gg', 'esports.gg: Bungie''s Marathon delayed indefinitely', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb', NULL, 'GGMetric case file', 'Case file 05 · Infinity Ward', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9431288b-28e2-4156-8e06-da64f8042f94', NULL, 'Case file critic chart', 'Critic scores printed on the Infinity Ward case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('70c29b35-7068-4ef6-88a2-e0007d82b8b9', 'https://en.wikipedia.org/wiki/Infinity_Ward', 'Wikipedia', 'Wikipedia: Infinity Ward', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1a19cc4e-4977-4d3d-bca5-8df592d46543', 'https://en.wikipedia.org/wiki/Acquisition_of_Activision_Blizzard_by_Microsoft', 'Wikipedia', 'Wikipedia: Acquisition of Activision Blizzard by Microsoft', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('96572498-f2b7-4906-8dea-d393418899d1', 'https://www.gameinformer.com/b/news/archive/2010/04/23/four-more-join-infinity-ward-exodus-seven-respawn.aspx', 'Game Informer', 'Game Informer: Seven More Join Infinity Ward Exodus, Seven Respawn', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b3de5ada-014c-4442-8a04-f447aa8edded', 'https://www.pcgamesn.com/titanfall-2/titanfall-devs-leave-respawn-infinity-ward?tw=PCGN1', 'PCGamesN', 'PCGamesN: Several Titanfall devs have left Respawn for Infinity Ward', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d2d55a80-0b7a-4f69-9911-3027b5c6bcb3', 'https://kotaku.com/call-of-duty-layoffs-infinity-ward-raven-sledgehammer-1851198666', 'Kotaku', 'Kotaku: Not Even Call Of Duty Devs Are Safe From Layoffs', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c0b60c20-c86b-404c-bb62-a12265799049', 'https://gameranx.com/updates/id/543749/article/microsoft-layoffs-hit-call-of-duty-studios-sledgehammer-raven-high-moon/', 'Gameranx', 'Gameranx: Microsoft Layoffs Hit Call of Duty Studios Sledgehammer, Raven & High Moon', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5b5bd62f-2617-4d54-afba-fb241cc88d46', 'https://www.techspot.com/news/113945-xbox-lays-off-268-more-people-activision-takes.html', 'TechSpot', 'TechSpot: Xbox lays off 268 more people as Activision takes over Halo', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4c7300f4-a49d-4b7c-8271-1b60b4ac0ea4', 'https://gamespot.com/articles/modern-warfare-dev-infinity-ward-opens-new-studio-in-austin-texas/1100-6496908/', 'GameSpot', 'GameSpot: Modern Warfare Dev Infinity Ward Opens New Studio In Austin, Texas', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('63ecacbb-03df-4dab-a61e-8aeeda6d6364', 'https://www.videogameschronicle.com/news/infinity-ward-expands-again-with-new-studio-in-austin-texas/', 'VGC', 'VGC: Infinity Ward expands again with new studio in Austin, Texas', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ba700ef4-f9fa-45ed-8953-4d996890e3d6', 'https://purexbox.com/news/2024/05/call-of-duty-black-ops-6-is-launching-day-one-on-xbox-game-pass', 'Pure Xbox', 'Pure Xbox: Call Of Duty: Black Ops 6 Is Launching Day One On Xbox Game Pass', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d584ec87-b07f-4c9f-99ec-bc3e863c652d', 'https://www.invenglobal.com/articles/23360/call-of-duty-modern-warfare-4-not-included-in-xbox-game-pass-day-one', 'Inven Global', 'Inven Global: Call of Duty: Modern Warfare 4 Not Included in Xbox Game Pass Day One', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('6747f73f-7c9b-4443-8e99-47438125e12f', 'https://www.purexbox.com/news/2025/12/xbox-and-activision-issue-statement-on-the-future-of-call-of-duty-following-black-ops-7-backlash', 'Pure Xbox', 'Pure Xbox: Xbox & Activision issue statement on the future of Call of Duty following Black Ops 7 backlash', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f998c819-41ea-4422-b0b6-9a343e5bfdf4', 'https://gematsu.com/2026/05/call-of-duty-modern-warfare-4-announced-for-ps5-xbox-series-switch-2-and-pc', 'Gematsu', 'Gematsu: Call of Duty: Modern Warfare 4 announced for PS5, Xbox Series, Switch 2, and PC', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('881da6cf-54de-4d78-b6b0-bd3d9e1c8b2f', 'https://insider-gaming.com/infinity-ward-mw4-beta-problems-tackling-first/', 'Insider Gaming', 'Insider Gaming: Infinity Ward confirms the MW4 beta problems it''s tackling first', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b49aa72e-2494-4c41-9e1d-ed4ded116da9', 'https://en.wikipedia.org/wiki/Call_of_Duty_4:_Modern_Warfare', 'Wikipedia', 'Wikipedia: Call of Duty 4: Modern Warfare', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('15067275-fde0-4a83-8f5c-1ae0b06f8218', 'https://en.wikipedia.org/wiki/Call_of_Duty:_Modern_Warfare_2', 'Wikipedia', 'Wikipedia: Call of Duty: Modern Warfare 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c512d3de-90ea-4256-bcdc-dc7a4cb83997', 'https://en.wikipedia.org/wiki/Call_of_Duty:_Modern_Warfare_3', 'Wikipedia', 'Wikipedia: Call of Duty: Modern Warfare 3', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3495b74b-f505-4201-81bf-aaa8885832f1', 'https://www.gameinformer.com/b/news/archive/2010/04/23/four-more-join-infinity-ward-exodus-seven-respawn.aspx', 'Game Informer', 'Game Informer: Seven More Join Infinity Ward Exodus, Seven Respawn', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4e6e66c1-3e52-4905-ab43-d51c685c6a86', 'https://en.wikipedia.org/wiki/Call_of_Duty:_Ghosts', 'Wikipedia', 'Wikipedia: Call of Duty: Ghosts', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3dd3b887-083f-4d9d-bbd3-e0266f71a866', 'https://en.wikipedia.org/wiki/Infinity_Ward', 'Wikipedia', 'Wikipedia: Infinity Ward', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('503567c5-af99-4f3c-b137-11ffaedbf3e4', 'https://en.wikipedia.org/wiki/Call_of_Duty:_Infinite_Warfare', 'Wikipedia', 'Wikipedia: Call of Duty: Infinite Warfare', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('100d6758-d25c-4d76-9104-4f9a79f0a6a0', 'https://mein-mmo.de/en/cod-modern-warfare-review-first-reviews-on-metacritic,436431', 'Mein-MMO', 'Mein-MMO: CoD Modern Warfare review - first reviews on Metacritic', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f1bd3ebc-1f66-426b-89af-38f8b310a84a', 'https://gematsu.com/2019/10/call-of-duty-modern-warfare-earns-over-600-million-in-first-three-days', 'Gematsu', 'Gematsu: Call of Duty: Modern Warfare earns over $600 million in first three days', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('75d5324a-932e-4808-be71-0a3120b5e6b4', 'https://www.levelup.com/noticias/la-beta-de-modern-warfare-fue-la-mas-popular-en-la-historia-de-call-of-duty/', 'LevelUp', 'LevelUp: Modern Warfare''s beta was the most popular in Call of Duty history', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('fde1a2d5-6b54-43c7-a48c-2849e50532ef', 'https://www.charlieintel.com/modern-warfare/gameinformer-interviews-infinity-ward-on-call-of-duty-modern-warfare-development-campaign-origins-and-more-55897/', 'Charlie Intel', 'Charlie Intel: Game Informer interviews Infinity Ward on Modern Warfare development', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('73908291-8196-43f9-977a-b9e4812c9fdb', 'https://en.wikipedia.org/wiki/Call_of_Duty:_Warzone_(2020_video_game)', 'Wikipedia', 'Wikipedia: Call of Duty: Warzone (2020 video game)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ca9e3747-e976-40d3-b299-2f7ae5e0ba43', 'https://www.windowscentral.com/gaming/call-of-duty-modern-warfare-2-crosses-dollar1-billion-in-sales-after-10-days', 'Windows Central', 'Windows Central: Call of Duty: Modern Warfare 2 crosses $1 billion in sales after 10 days', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9a4cf4e6-34e7-420b-aaa9-9edf1aa988ea', 'https://opencritic.com/game/13349/call-of-duty-modern-warfare-ii-2022-/reviews', 'OpenCritic', 'OpenCritic: Call of Duty: Modern Warfare II (2022) reviews', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('94ee0646-b4b9-4784-a392-5d5191cd2aad', 'https://www.gfinityesports.com/article/modern-warfare-2-player-feedback', 'Gfinity', 'Gfinity: Modern Warfare 2 players slam Infinity Ward for refusing to change mini-map', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('61d1aff4-259a-4ad3-9009-60090406a106', 'https://www.pcgamer.com/uk/call-of-duty-modern-warfares-narrative-and-design-directors-leave-infinity-ward/', 'PC Gamer', 'PC Gamer: Modern Warfare''s narrative and design directors leave Infinity Ward', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('deb033ed-cddb-4046-9852-aae3fe1a1a3f', 'https://en.wikipedia.org/wiki/Call_of_Duty:_Modern_Warfare_4', 'Wikipedia', 'Wikipedia: Call of Duty: Modern Warfare 4', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bc3efc6a-921e-46d5-9567-fdc0cc571a4c', 'https://opencritic.com/game/20690/view', 'OpenCritic', 'OpenCritic: Call of Duty: Modern Warfare 4', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1b3daa70-11b0-4deb-a22b-05a84f411852', 'https://notebookcheck.net/call-of-duty-modern-warfare-4-beta-steam-player-count-falls-by-65-amid-mixed-reviews.1376440.0.html', 'Notebookcheck', 'Notebookcheck: MW4 beta Steam player count falls by 65% amid mixed reviews', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('69593f45-2c0b-4772-92cf-c5ff7d9b8f0f', 'https://insider-gaming.com/modern-warfare-4-emerges-best-steam-rating-decade/', 'Insider Gaming', 'Insider Gaming: Modern Warfare 4 emerges to best Call of Duty Steam rating in a decade', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('68666219-2e5e-44cd-94dc-f6665b512d91', NULL, 'GGMetric case file', 'Case file 04 · Insomniac Games', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3eca0e0e-90c2-46b9-8297-1d8a08be5400', NULL, 'Case file critic chart', 'Critic scores printed on the Insomniac Games case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('e3e8d440-56f7-42b3-9fdd-9742fd05592d', 'https://en.wikipedia.org/wiki/Insomniac_Games', 'Wikipedia', 'Wikipedia: Insomniac Games', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d456d9a2-16d6-43f0-af69-a9a44642f482', 'https://gematsu.com/2019/08/sony-interactive-entertainment-acquires-insomniac-games', 'Gematsu', 'Gematsu: Sony Interactive Entertainment acquires Insomniac Games', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('585ccc58-1f27-44dc-b2af-5fbee239a635', 'https://gematsu.com/2025/01/insomniac-games-ceo-ted-price-to-retire-from-games-industry-in-march-new-co-studio-heads-announced', 'Gematsu', 'Gematsu: Insomniac CEO Ted Price to retire, new co-studio heads announced', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('856db65f-e08b-4e29-a5b0-701a84563325', 'https://www.gameinformer.com/news/2023/12/22/insomniac-addresses-ransomware-hack-marvels-wolverine-development-will-continue-as', 'Game Informer', 'Game Informer: Insomniac addresses ransomware hack', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ad9e68e4-652d-405e-8b2f-20c4062fd92e', 'https://www.gematsu.com/2024/02/sony-interactive-entertainment-lays-off-900-staff-closes-london-studio', 'Gematsu', 'Gematsu: SIE lays off 900 staff, closes London Studio', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('77d77752-6cdb-4acf-91de-225c9123fa35', 'https://www.videogameschronicle.com/news/insomniac-calls-this-weeks-layoffs-a-solemn-and-unprecedented-moment-for-the-studio', 'VGC', 'VGC: Insomniac calls layoffs ''a solemn and unprecedented moment''', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bbf62081-f308-45ac-a383-d78dc623fb3f', 'https://www.gfinityesports.com/article/insomniac-to-be-affected-by-more-sony-layoffs-according-to-report', 'Gfinity', 'Gfinity: Insomniac to be affected by more Sony layoffs, per leaks', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4c352577-5b23-4206-8d06-3139a0c40716', 'https://godisageek.com/2026/09/insomniac-venom-still-in-development/', 'GodisaGeek', 'GodisaGeek: Insomniac''s standalone Venom game is still alive, insider says', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bb60288b-cd5d-48b7-92c9-28561ec69214', 'https://www.notebookcheck.net/Marvel-s-Wolverine-Insomniac-s-worst-rated-game-in-nearly-a-decade.1397048.0.html', 'Notebookcheck', 'Notebookcheck: Marvel''s Wolverine is Insomniac''s worst-rated game in nearly a decade', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('19010c00-c2f9-45e5-bae8-2d73fd227fa8', 'https://insider-gaming.com/insomniac-marvels-wolverine-no-generative-ai/', 'Insider Gaming', 'Insider Gaming: Insomniac says Wolverine has no generative AI assets', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('96f4083e-fcdf-4b5e-922d-a92c37aca0f3', 'https://vgtimes.com/articles/164714-why-marvels-wolverine-is-already-facing-criticism.html', 'VGTimes', 'VGTimes: Why Marvel''s Wolverine is already facing criticism', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3cd75525-e0ef-41ab-9b9a-8a2a8e490688', 'https://www.pushsquare.com/news/2026/06/wolverine-isnt-out-until-september-but-its-already-one-of-ps5s-best-selling-games', 'Push Square', 'Push Square: Wolverine already one of PS5''s best-selling games (Jun 2026)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('73d7cdf5-169b-420a-98e8-5a6556861313', 'https://en.wikipedia.org/wiki/Resistance:_Fall_of_Man', 'Wikipedia', 'Wikipedia: Resistance: Fall of Man', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('62bf1ea4-b714-448c-a05c-8a50bec2694b', 'https://en.wikipedia.org/wiki/Ratchet_%26_Clank_Future:_Tools_of_Destruction', 'Wikipedia', 'Wikipedia: Ratchet & Clank Future: Tools of Destruction', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2593d08a-886e-4fcf-9f4c-d36eef90d843', 'https://www.thegamer.com/playstation-ratchet-clank-best-game-ranked/', 'TheGamer', 'TheGamer: Every PlayStation Ratchet & Clank game ranked', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3948018c-7e4f-499b-9533-6821587a80f0', 'https://en.wikipedia.org/wiki/Resistance_2', 'Wikipedia', 'Wikipedia: Resistance 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ad68fa50-a09a-420f-bc15-37ebac25794d', 'https://www.vgchartz.com/game/32975/ratchet-amp-clank-future-a-crack-in-time/sales', 'VGChartz', 'VGChartz: A Crack in Time sales', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1dca5e56-e942-48c2-b84a-1b49d96f3759', 'https://en.wikipedia.org/wiki/Forza_Horizon_2', 'Wikipedia', 'Wikipedia: Forza Horizon 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5590fbed-a210-425c-bec8-1e9310268ace', 'https://www.vgchartz.com/game/32975/ratchet-amp-clank-future-a-crack-in-time/reviews', 'VGChartz', 'VGChartz: A Crack in Time reviews', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d84674df-4d41-422c-baaf-f86482c1071c', 'https://www.thegamer.com/playstation-ratchet-clank-best-game-ranked/', 'TheGamer', 'TheGamer: Every PlayStation Ratchet & Clank game ranked', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5823318d-b1c0-4fdb-82e3-5bcea461bb83', 'https://en.wikipedia.org/wiki/Resistance_3', 'Wikipedia', 'Wikipedia: Resistance 3', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f37749bc-ddfd-4e72-8cd3-f0386d10ba01', 'https://gamedeveloper.com/business/insomniac-games-walks-away-from-i-resistance-i-franchise', 'Game Developer', 'Game Developer: Insomniac Games walks away from Resistance franchise', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('27b08155-06e4-4c92-a34c-bb06cd40dc85', 'https://en.wikipedia.org/wiki/Fuse_(video_game)', 'Wikipedia', 'Wikipedia: Fuse (video game)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4fd43b85-28af-4837-8814-fea801a7e95b', 'https://www.thesixthaxis.com/2012/09/29/focus-groups-said-overstrikes-style-was-something-for-their-little-brother/', 'TheSixthAxis', 'TheSixthAxis: Focus groups said Overstrike''s style was ''something for their little brother''', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('91a46290-3b79-4ceb-9e66-531ac344f363', 'https://www.gamespot.com/news/insomniacs-fuse-delayed-6403180', 'GameSpot', 'GameSpot: Insomniac''s Fuse delayed', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c69f6f0e-8ea6-4094-9d4f-b6d95b1542d0', 'https://en.wikipedia.org/wiki/Sunset_Overdrive', 'Wikipedia', 'Wikipedia: Sunset Overdrive', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('abd3d8f2-5cfb-4604-9d7c-1d9140f63f7f', 'https://en.wikipedia.org/wiki/Ratchet_%26_Clank_(2016_video_game)', 'Wikipedia', 'Wikipedia: Ratchet & Clank (2016 video game)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2e2251f4-4429-43b3-926b-b6ff55a24270', 'https://www.kitguru.net/gaming/damien-cox/insomniacs-ratchet-clank-remake-is-its-most-successful-game-ever/', 'KitGuru', 'KitGuru: Insomniac''s Ratchet & Clank remake is its most successful game ever', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ee917f74-4e8b-40c5-81d4-89db170b80b7', 'https://en.wikipedia.org/wiki/Marvel%27s_Spider-Man_(video_game)', 'Wikipedia', 'Wikipedia: Marvel''s Spider-Man (video game)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0449872a-e3d3-4794-981a-5afc8470769e', 'https://www.thegamer.com/spider-man-20-million-copies-sold/', 'TheGamer', 'TheGamer: Spider-Man has sold 20 million copies', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2ae5be08-463c-4f27-a3fc-ea631de776b8', 'https://en.wikipedia.org/wiki/Marvel%27s_Spider-Man:_Miles_Morales', 'Wikipedia', 'Wikipedia: Marvel''s Spider-Man: Miles Morales', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('400752aa-9607-48fd-b2d7-9d64ab0024ca', 'https://gamingbolt.com/marvels-spider-man-miles-morales-has-sold-over-10-2-million-units', 'GamingBolt', 'GamingBolt: Miles Morales has sold over 14.4 million units', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('739c706a-ba4c-4144-9026-88ab41bdc7d9', 'https://en.wikipedia.org/wiki/Rift_Apart', 'Wikipedia', 'Wikipedia: Ratchet & Clank: Rift Apart', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0b39c94d-6ab6-417f-a474-3d985c7d5f7f', 'https://videogameschronicle.com/news/review-round-up-ratchet-clank-rift-apart-is-one-of-the-best-games-in-the-series', 'VGC', 'VGC: Review round-up: Rift Apart is one of the best games in the series', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d929a5cf-1709-45b1-8aa4-a35a35671e45', 'https://gameworldobserver.com/2021/06/09/insomniac-employees-on-making-ratchet-clank-rift-apart-without-crunch-and-suffering', 'Game World Observer', 'Game World Observer: Insomniac employees on making Rift Apart without crunch', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1e3596df-3f8f-474c-a524-213211178b4b', 'https://en.wikipedia.org/wiki/Marvel%27s_Spider-Man_2', 'Wikipedia', 'Wikipedia: Marvel''s Spider-Man 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c2714d86-0489-43ba-87ab-86bbf05bbf31', 'https://mp1st.com/news/marvels-spider-man-2-budget-was-315-million-leaks-reveal', 'MP1st', 'MP1st: Spider-Man 2 budget was $315 million, data breach reveals', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('a98f44c5-f3b9-4557-8f52-fef3d7366cf1', 'https://en.wikipedia.org/wiki/Marvel%27s_Wolverine', 'Wikipedia', 'Wikipedia: Marvel''s Wolverine', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('e8af0d15-f1fd-4016-97f2-51197817301e', 'https://www.levelup.com/en/news/marvels-wolverine-gets-a-metacritic-score-and-reviews-are-worse-than-expected/', 'LevelUp', 'LevelUp: Marvel''s Wolverine gets a Metacritic score, and reviews are worse than expected', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4118be8b-e48d-461b-9605-8314bce522c3', 'https://www.pushsquare.com/news/2026/10/wolverine-ps5-sales-estimates-are-somewhat-soft-but-heres-why-im-not-worried', 'Push Square', 'Push Square: Wolverine PS5 sales estimates are somewhat soft', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b740c741-359d-413a-8879-1c7ae31b3469', 'https://www.levelup.com/en/news/marvels-wolverine-director-responds-to-negative-comments-says-fans-will-always-find-stuff-to-complain-about-even-if-the-game-is-good/', 'LevelUp', 'LevelUp: Wolverine director responds to negative comments', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2107d776-ff4a-4326-aed8-259db779920d', NULL, 'GGMetric case file', 'Case file 07 · Playground Games', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5460a660-4605-4c1c-9260-e4003485a913', NULL, 'Case file critic chart', 'Critic scores printed on the Playground Games case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('079a64fe-81fa-4b73-ac13-7d282e6087bd', 'https://en.wikipedia.org/wiki/Playground_Games', 'Wikipedia', 'Wikipedia: Playground Games', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('497bb0b1-3ae2-4409-97dd-c6cb92cd3a55', 'https://gamespot.com/articles/forza-horizon-forza-goes-open-world/1100-6380081/', 'GameSpot', 'GameSpot: Forza Horizon – Forza goes open world', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b1f3b0f0-8324-4718-8211-be9fb90bd180', 'https://wccftech.com/playground-rpg-influenced-deal-microsoft/', 'Wccftech', 'Wccftech: Playground – our RPG influenced the deal with Microsoft', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2467f4e0-d052-4917-b2c3-bfead9856a58', 'https://www.gameinformer.com/2022/01/05/playground-games-co-founder-leaving-forza-horizon-5-studio-after-12-years', 'Game Informer', 'Game Informer: Playground Games co-founder leaving after 12 years', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2f210c5e-01d1-403d-8107-f99e505991ec', 'https://www.gtplanet.net/microsoft-layoffs-turn10-20250702/', 'GTPlanet', 'GTPlanet: Microsoft cuts Forza Motorsport''s development staff by ''nearly 50%''', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('8223c8a9-b84b-42aa-b594-98c369feba7e', 'https://www.videogameschronicle.com/news/xbox-has-officially-delayed-fable-to-2026-its-definitely-worth-the-wait', 'VGC', 'VGC: Xbox has officially delayed Fable to 2026', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7a335b16-e1db-4fbb-a393-d69578bbdfcc', 'https://heise.de/-11312930', 'heise', 'heise: Fable delayed to February 2027', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ea966bb8-0fd6-4d1e-b787-6b3a5ad14f5d', 'https://www.thestar.com.my/tech/tech-news/2026/07/07/microsofts-xbox-to-cut-3200-jobs-divestfive-studios-in-major-overhaul', 'The Star', 'The Star: Microsoft''s Xbox to cut 3,200 jobs, divest five studios', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('66a34ff1-98a3-4a22-aa0a-ab226f083d8e', 'https://www.gosugamers.net/entertainment/news/79245-xbox-merges-playground-games-and-turn-10-to-lead-fable-and-forza-in-latest-reset', 'GosuGamers', 'GosuGamers: Xbox merges Playground Games and Turn 10 to lead Fable and Forza', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d2e98dfc-464d-4c7b-aa1c-4bdafbf85f58', 'https://www.notebookcheck.net/Microsoft-lays-off-Xbox-employees-in-major-studio-reorganization.1406464.0.html', 'Notebookcheck', 'Notebookcheck: Microsoft lays off Xbox employees in major studio reorganization', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('06ecb637-a479-4899-bd72-515c1a80599b', 'https://wccftech.com/fable-development-slow-microsoft-insistence-in-house-engines/amp/', 'Wccftech', 'Wccftech: Fable development reportedly slow due to Microsoft''s insistence on in-house engines', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('521dcf1f-e280-4acd-beef-bd338b3a45f2', 'https://www.gamenguide.com/articles/108683/20260729/fable-reportedly-goes-uncomfortably-over-budget-ahead-2027-release.htm', 'Game & Guide', 'Game & Guide: Fable reportedly goes ''uncomfortably'' over budget', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0f351adb-4013-4b98-9257-b15f0729aa86', 'https://en.wikipedia.org/wiki/Forza_Horizon', 'Wikipedia', 'Wikipedia: Forza Horizon', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d9b7df8c-eada-44d2-b54e-cb387226aa21', 'https://gamespot.com/articles/forza-horizon-forza-goes-open-world/1100-6380081/', 'GameSpot', 'GameSpot: Forza Horizon – Forza goes open world', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4d7ad5ae-ce75-4c0c-ba56-c4afbbe86cf5', 'https://en.wikipedia.org/wiki/Forza_Horizon_3', 'Wikipedia', 'Wikipedia: Forza Horizon 3', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f624b38e-abec-48d3-8b36-cf888f8cc3b0', 'https://en.wikipedia.org/wiki/Forza_Horizon_4', 'Wikipedia', 'Wikipedia: Forza Horizon 4', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bd4c8c97-6188-42f1-92ef-3633b5587a01', 'https://wccftech.com/playground-rpg-influenced-deal-microsoft/', 'Wccftech', 'Wccftech: Playground – our RPG influenced the deal with Microsoft', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f25c4417-8eb9-4194-98c4-dff3a735be1e', 'https://en.wikipedia.org/wiki/Forza_Horizon_5', 'Wikipedia', 'Wikipedia: Forza Horizon 5', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7522aaee-8562-4665-934d-6beb85e0069c', 'https://www.gameinformer.com/2022/01/05/playground-games-co-founder-leaving-forza-horizon-5-studio-after-12-years', 'Game Informer', 'Game Informer: Playground Games co-founder leaving after 12 years', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5483bdda-3ca4-41ee-9506-c5897e583bbb', 'https://propakistani.pk/2026/05/23/forza-horizon-6-sets-a-new-steam-record/amp/', 'ProPakistani', 'ProPakistani: Forza Horizon 6 sets a new Steam record', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('88f93582-0249-444d-aaa5-ca98ba2ba33f', 'https://en.wikipedia.org/wiki/Forza_Horizon_6', 'Wikipedia', 'Wikipedia: Forza Horizon 6', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('20098494-34ae-4acb-8a66-3a7e57914caa', 'https://www.nme.com/news/gaming-news/forza-horizon-6-is-the-best-reviewed-game-of-2026-so-far-3946010', 'NME', 'NME: Forza Horizon 6 is the best-reviewed game of 2026 so far', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('60a6457e-c9aa-44c7-9442-2853a8b6092d', 'https://steamcharts.com/app/2483190', 'SteamCharts', 'SteamCharts: Forza Horizon 6', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b2644bc7-7eb7-4207-8992-65208bb56b7e', 'https://godisageek.com/2026/08/forza-horizon-6-ps5-2027-delay/', 'God is a Geek', 'God is a Geek: Forza Horizon 6 PS5 release looks increasingly unlikely before 2027', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b6b75882-2011-4034-881b-8470a266014a', 'https://en.wikipedia.org/wiki/Fable_(2027_video_game)', 'Wikipedia', 'Wikipedia: Fable (2027 video game)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3e70410f-0b94-45ce-8ff8-284e2c652f4f', 'https://www.videogameschronicle.com/news/after-being-delayed-to-2027-fable-finally-has-an-actual-release-date/', 'VGC', 'VGC: After being delayed to 2027, Fable finally has an actual release date', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c3682a5c-da95-467c-9e5f-4a07754d47fd', 'https://gamingbolt.com/fable-what-the-heck-is-going-on', 'GamingBolt', 'GamingBolt: Fable – What the heck is going on?', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('890c939f-3226-4c72-a98d-fa6e4fdbb9cd', 'https://purexbox.com/news/2026/06/xboxs-30-minute-fable-gameplay-is-getting-great-feedback-aside-from-minor-concerns', 'Pure Xbox', 'Pure Xbox: Xbox''s 30-minute Fable gameplay is getting great feedback', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ab37f427-8fe6-4cbe-9bca-6dd3c4670b65', NULL, 'GGMetric case file', 'Case file 03 · Rockstar Games (Rockstar North)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7f937f7b-54fa-4351-9d47-cbb423f063af', NULL, 'Case file critic chart', 'Critic scores printed on the Rockstar Games (Rockstar North) case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('43611d94-cffa-48e0-85a8-c30e4b29603f', 'https://en.wikipedia.org/wiki/Rockstar_Games', 'Wikipedia', 'Wikipedia: Rockstar Games', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7930bc02-0619-4536-9f0b-c231d41d7b85', 'https://en.wikipedia.org/wiki/Rockstar_North', 'Wikipedia', 'Wikipedia: Rockstar North', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7fbb60e1-b8d9-47c6-8442-e4ab4f57e13e', 'https://en.wikipedia.org/wiki/Leslie_Benzies', 'Wikipedia', 'Wikipedia: Leslie Benzies', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('28f06fe3-1463-424e-8f6a-eaddfb219a1f', 'https://www.denofgeek.com/games/dan-houser-leaving-rockstar-games', 'Den of Geek', 'Den of Geek: Rockstar Games Co-Founder Is Leaving the Company', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('69b8f4ed-de23-4a1d-83bc-2a42a49c7786', 'https://www.gamereactor.eu/rockstar-accounts-speak-of-culture-of-crunch-and-fear/', 'Gamereactor', 'Gamereactor: Rockstar accounts speak of culture of crunch and fear', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3e4936aa-4228-475e-aaf2-5446a8e54874', 'https://windowscentral.com/gaming/xbox/report-rockstar-games-has-improved-workplace-culture-gta-6-to-feature-female-protagonist', 'Windows Central', 'Windows Central: Report: Rockstar Games has improved workplace culture', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('77aa6149-4118-46a9-a1aa-4b7cea902592', 'https://www.gamedeveloper.com/production/-justice-at-last-feels-within-reach-fired-rockstar-workers-rally-in-glasgow-as-union-busting-tribunal-begins', 'Game Developer', 'Game Developer: Fired Rockstar workers rally in Glasgow as union busting tribunal begins', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bfd856da-b8e2-4597-aa65-844dcdd9b07c', 'https://www.expressandstar.com/uk-news/employees-were-not-sacked-in-revenge-against-union-says-rockstar-chief-9290549', 'Express & Star', 'Express & Star: Employees were not sacked in revenge against union, says Rockstar chief', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d0fd94dd-b4a5-4cf3-8a23-7b7458770f9e', 'https://www.take2games.com/ir/news/rockstar-games-acquire-video-games-deluxe', 'Take-Two', 'Take-Two: Rockstar Games to Acquire Video Games Deluxe', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('31d7cdff-0df9-4f1f-adea-87c20e43c645', 'https://en.wikipedia.org/wiki/Rockstar_Vancouver', 'Wikipedia', 'Wikipedia: Rockstar Vancouver', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('3aafbdc3-ed47-48b2-a120-26a2cc67dcb3', 'https://wccftech.com/gta-6-crunch-rockstar-qa-november-deadline/amp/', 'Wccftech', 'Wccftech: GTA 6 final crunch hits Rockstar hard (Glassdoor reports)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c6d7de3f-7c8a-487e-bc33-d5f47257fa18', 'https://www.gamedeveloper.com/business/gta-v-surpasses-230-million-sales-months-before-gta-vi-touches-down', 'Game Developer', 'Game Developer: GTA V surpasses 230 million sales months before GTA VI touches down', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ad781b0c-fbf5-43a3-a4a3-d45ec84b3beb', 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_IV', 'Wikipedia', 'Wikipedia: Grand Theft Auto IV', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('18b306df-3616-41c1-943b-db9bc8cec1c0', 'https://en.wikipedia.org/wiki/Red_Dead_Redemption', 'Wikipedia', 'Wikipedia: Red Dead Redemption', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0792df69-396f-4479-b908-7e04da0a633d', 'https://en.wikipedia.org/wiki/Max_Payne_3', 'Wikipedia', 'Wikipedia: Max Payne 3', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0bf2a78f-714e-4bc0-8cf1-85afac58619b', 'https://en.wikipedia.org/wiki/Rockstar_Vancouver', 'Wikipedia', 'Wikipedia: Rockstar Vancouver', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2a688bc5-eaa6-4a25-8b52-238c0d5b06d1', 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_V', 'Wikipedia', 'Wikipedia: Grand Theft Auto V', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('743fd05e-0f95-4a22-8d7e-5d8ab3338897', 'https://www.gamedeveloper.com/business/gta-v-surpasses-230-million-sales-months-before-gta-vi-touches-down', 'Game Developer', 'Game Developer: GTA V surpasses 230 million sales months before GTA VI touches down', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f5645f1b-75a9-4575-8676-895f2fa21ae0', 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_Online', 'Wikipedia', 'Wikipedia: Grand Theft Auto Online', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('e2ec9a68-abfa-4ef6-b1c1-ba9e997be9e1', 'https://en.wikipedia.org/wiki/Red_Dead_Redemption_2', 'Wikipedia', 'Wikipedia: Red Dead Redemption 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c03ad5a8-614b-4617-b5cd-b8096c0c9843', 'https://www.gamereactor.eu/rockstar-accounts-speak-of-culture-of-crunch-and-fear/', 'Gamereactor', 'Gamereactor: Rockstar accounts speak of culture of crunch and fear', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('8338d28c-4d1d-4aa5-bcb8-1d0efd42f69b', 'https://www.tweaktown.com/news/63521/red-dead-redemption-2-required-ruthless-crunch-rockstar/index.html', 'TweakTown', 'TweakTown: Red Dead Redemption 2 required ruthless crunch at Rockstar', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d4d86d3a-dfae-4fe2-b641-82d26a7bb0a4', 'https://en.wikipedia.org/wiki/Red_Dead_Online', 'Wikipedia', 'Wikipedia: Red Dead Online', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('d62c84e6-4c37-4772-b92f-8bb8f3432a53', 'https://en.wikipedia.org/wiki/Grand_Theft_Auto:_The_Trilogy_%E2%80%93_The_Definitive_Edition', 'Wikipedia', 'Wikipedia: Grand Theft Auto: The Trilogy – The Definitive Edition', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('99c3b7dc-b6e2-46fc-8f19-fbbc96b0f47d', 'https://www.take2games.com/ir/news/rockstar-games-acquire-video-games-deluxe', 'Take-Two', 'Take-Two: Rockstar Games to Acquire Video Games Deluxe', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('fb3aa415-e374-4a68-b085-1e61c00ad3d5', 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI', 'Wikipedia', 'Wikipedia: Grand Theft Auto VI', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('71c05d39-354c-4914-9b1a-f5323bc7e331', 'https://www.thurrott.com/?p=329342', 'Thurrott', 'Thurrott: GTA VI Has Been Delayed Again to November 19, 2026', NULL, '2026-12-01 16:27:16.418807-06', 'news');
INSERT INTO public.sources VALUES
	('96d5c7db-2b44-445f-9723-e3efb9689722', 'https://www.gtaboom.com/take-two-says-gta-6-pre-orders-vastly-beat-its-forecasts-ace9', 'GTABoom', 'GTABoom: Take-Two says GTA 6 pre-orders vastly beat its forecasts', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4a757b3c-cebd-41d3-897a-2e91ce8279f2', 'https://www.notebookcheck.net/GTA-6-developers-say-overtime-crunch-is-built-into-Rockstars-contracts.1335475.0.html', 'Notebookcheck', 'Notebookcheck: GTA 6 developers say overtime crunch is built into Rockstar''s contracts', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('810511a9-1cf6-499e-a67f-2e0fedd0b693', NULL, 'GGMetric case file', 'Case file 08 · Sucker Punch Productions', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b6ae4fb9-ff53-4e14-beaf-a71b791351e5', NULL, 'Case file critic chart', 'Critic scores printed on the Sucker Punch Productions case file', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c1f82da6-194f-4768-a242-ab3bb364c2f8', 'https://en.wikipedia.org/wiki/Sucker_Punch_Productions', 'Wikipedia', 'Wikipedia: Sucker Punch Productions', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5e7c689c-f7e5-403b-83cc-ae4ff1f1d2e7', 'https://gameinformer.com/games/infamous_2/b/ps3/archive/2010/06/09/sly-devils-history-of-sucker-punch', 'Game Informer', 'Game Informer: Sly Devils – History of Sucker Punch', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b69abeae-14d4-4331-923b-fe44f98e9370', 'https://www.engadget.com/2011-08-02-sony-acquires-infamous-dev-sucker-punch-productions.html', 'Engadget', 'Engadget: Sony acquires inFamous dev Sucker Punch Productions', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('bb3519e1-8633-453a-9de1-ad845b175cbe', 'https://www.engadget.com/2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-numbers-unknown.html', 'Engadget', 'Engadget: Infamous dev Sucker Punch hit by layoffs, numbers unknown', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('f3fb8ed9-192c-4256-a7f9-5edc7ec7d899', 'https://www.videogameschronicle.com/news/brian-fleming-co-founder-of-ghost-of-yotei-studio-sucker-punch-is-leaving-the-studio', 'VGC', 'VGC: Brian Fleming, co-founder of Ghost of Yotei studio Sucker Punch, is leaving the studio', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('4a910d5f-56f2-4181-ba8f-31c59b19db77', 'https://www.thegamebusiness.com/p/sucker-punch-co-founder-brian-fleming', 'The Game Business', 'The Game Business: Sucker Punch co-founder Brian Fleming steps down', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('b57d21bd-4a99-4124-852d-da0f3f64fdb2', 'https://insider-gaming.com/sucker-punch-productions-co-founder-leaves-studio-after-nearly-30-years/', 'Insider Gaming', 'Insider Gaming: Sucker Punch Productions co-founder leaves studio after nearly 30 years', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('64d43195-dbef-47f8-bdea-bf300cd92094', 'https://www.ggrecon.com/articles/ghost-of-tsushima-movie-gets-disappointing-release-update/', 'GGRecon', 'GGRecon: Ghost of Tsushima movie gets disappointing release update', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('2f211dd9-95e4-4a14-9e0f-e85dd4bf1c1f', 'https://www.levelup.com/noticia/ghost-of-yotei-sucker-punch-responde-a-la-polemica-woke-y-explica-por-que-atsu-es-la-protagonista-de-la-nueva-entrega/', 'LevelUp', 'LevelUp: Sucker Punch responde a la polémica ''woke''', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('cc75b8e0-d640-4120-8d67-62e2a2aa8c97', 'https://www.digitalcitizen.life/ghost-of-yotei-reportedly-nears-5-million-sales-as-playstations-2026-lineup-struggles/', 'Digital Citizen', 'Digital Citizen: Ghost of Yotei reportedly nears 5 million sales', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('8c821f11-86fb-4f37-b2b2-9e704d656d08', 'https://stevivor.com/news/here-are-all-the-winners-of-the-game-awards-2025/', 'Stevivor', 'Stevivor: All the winners of The Game Awards 2025', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c5e7429d-2785-4385-99f6-d77b5545fd31', 'https://press-start.com.au/news/playstation/2026/02/13/the-ghost-of-yotei-legends-release-date-has-been-confirmed/', 'Press Start', 'Press Start: Ghost of Yotei Legends release date confirmed', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1563c6e7-bc62-4cc0-b6e6-b5b0237bfe14', 'https://www.notebookcheck.net/Ghost-of-Yotei-leak-backfires-as-Redditor-faces-ridicule-ahead-of-State-of-Play-reveal.1054675.0.html', 'Notebookcheck', 'Notebookcheck: Ghost of Yotei leak backfires as Redditor faces ridicule', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c64ece79-9b94-460a-817c-e00ae22c182e', 'https://en.wikipedia.org/wiki/Sly_2:_Band_of_Thieves', 'Wikipedia', 'Wikipedia: Sly 2: Band of Thieves', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ac3979da-5f22-4b9c-849d-1bfe756661dd', 'https://en.wikipedia.org/wiki/Sly_3:_Honor_Among_Thieves', 'Wikipedia', 'Wikipedia: Sly 3: Honor Among Thieves', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('c8243eeb-d979-49e4-8a97-4690edf7d903', 'https://en.wikipedia.org/wiki/Infamous_(video_game)', 'Wikipedia', 'Wikipedia: Infamous (video game)', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('1c73a29e-8da9-41d1-a743-72eeeb2db023', 'https://gameinformer.com/games/infamous_2/b/ps3/archive/2010/06/09/sly-devils-history-of-sucker-punch', 'Game Informer', 'Game Informer: Sly Devils – History of Sucker Punch', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5396c0f9-969d-4efd-817d-51bd9bbc74ad', 'https://en.wikipedia.org/wiki/Infamous_2', 'Wikipedia', 'Wikipedia: Infamous 2', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('406ce181-bc7b-4077-94f1-2bc77f38ca95', 'https://www.engadget.com/2011-08-02-sony-acquires-infamous-dev-sucker-punch-productions.html', 'Engadget', 'Engadget: Sony acquires inFamous dev Sucker Punch Productions', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('0c154d9f-b1ef-4e31-8f84-9a39919e52a0', 'https://en.wikipedia.org/wiki/Infamous_Second_Son', 'Wikipedia', 'Wikipedia: Infamous Second Son', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('5b102465-c195-4118-b7c4-0af918a21736', 'https://www.engadget.com/2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-numbers-unknown.html', 'Engadget', 'Engadget: Infamous dev Sucker Punch hit by layoffs, numbers unknown', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('36f41d35-68ff-4bb6-8516-08a7e56fb397', 'https://opencritic.com/game/222/view', 'OpenCritic', 'OpenCritic: inFamous: First Light', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('40708d62-2369-48b6-a6b6-bb7dfdcba7c8', 'https://www.engadget.com/2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-numbers-unknown.html', 'Engadget', 'Engadget: Infamous dev Sucker Punch hit by layoffs, numbers unknown', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('415186ae-5b9d-4973-a248-8f033d2b9d6e', 'https://en.wikipedia.org/wiki/Ghost_of_Tsushima', 'Wikipedia', 'Wikipedia: Ghost of Tsushima', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('22af3f6b-9425-46d8-9694-bf5431cd5d32', 'https://gematsu.com/2020/04/the-last-of-us-part-ii-launches-june-19-ghost-of-tsushima-delayed-to-july-17', 'Gematsu', 'Gematsu: The Last of Us Part II launches June 19, Ghost of Tsushima delayed to July 17', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('885bc7ce-dcee-4b24-957a-5e0d0b5c1f0a', 'https://gameworldobserver.com/2024/05/17/ghost-of-tsushima-57k-concurrent-players-steam-launch', 'Game World Observer', 'Game World Observer: Ghost of Tsushima 57k concurrent players on Steam launch', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ffb86b36-7cb1-4b4b-a470-9cec6a8ca907', 'https://press-start.com.au/news/playstation/2022/01/07/ghost-of-tsushima-has-sold-more-than-8-million-copies-worldwide/amp/', 'Press Start', 'Press Start: Ghost of Tsushima has sold more than 8 million copies worldwide', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('9b78df7c-0795-4cc8-afba-c27206c33ddd', 'https://www.gamepro.de/artikel/ghost-of-yotei-metacritic-opencritic,3440102.html', 'GamePro', 'GamePro: Ghost of Yotei Metacritic/OpenCritic', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('ba1eb6ad-991e-44c0-ac1b-f8308744af28', 'https://www.videogameschronicle.com/news/ghost-of-yotei-sold-3-3-million-copies-in-a-month-sony-says/', 'VGC', 'VGC: Ghost of Yotei sold 3.3 million copies in a month, Sony says', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('baf02352-4b37-4c2c-822e-9e14b26709f5', 'https://insider-gaming.com/ghost-of-yotei-developers-reveal-why-a-female-protagonist-was-chosen/', 'Insider Gaming', 'Insider Gaming: Ghost of Yotei developers reveal why a female protagonist was chosen', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('a9689d7a-6409-4188-8837-0353dc782900', 'https://gamingbolt.com/ghost-of-yotei-sales-are-outpacing-ghost-of-tsushima-in-their-launch-periods', 'GamingBolt', 'GamingBolt: Ghost of Yōtei sales are outpacing Ghost of Tsushima in their launch periods', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('7e45914b-2d15-427d-9442-ff48f37bda2c', 'https://www.videogameschronicle.com/news/ghost-of-yotei-is-getting-a-new-story-expansion-and-roguelike-mode-in-october-plus-a-complete-edition/', 'VGC', 'VGC: Ghost of Yotei is getting a new story expansion and roguelike mode in October, plus a Complete Edition', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('24391efb-c99a-4fa3-bfb6-43829d8117a0', 'https://www.pushsquare.com/games/ps5/ghost_of_yotei_echoes_of_sekigahara', 'Push Square', 'Push Square: Ghost of Yotei: Echoes of Sekigahara', NULL, '2026-12-01 16:27:16.418807-06', 'news'),
	('fad09131-d456-4dad-a63d-d8f3f99be6c1', 'https://www.tomsguide.com/gaming/playstation/ghost-of-yotei-dlc-echoes-of-sekigahara-missing-puzzle-piece', 'Tom''s Guide', 'Tom''s Guide: I finished the new Ghost of Yotei DLC in one sitting', NULL, '2026-12-01 16:27:16.418807-06', 'news');


--
-- Data for Name: studio_headcount; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.studio_headcount VALUES
	('b9e390ff-f9eb-4cb7-9ffa-2382d28af188', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '2023-01-01', 200, '~2023 · 200+ people', '2d8490e5-b5fa-444c-8adc-2c1c14c79004'),
	('a7ce7670-a05e-4534-a3c8-8518a10be612', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '2025-01-01', 100, 'Jan 2025 · fewer than 100', '2d8490e5-b5fa-444c-8adc-2c1c14c79004'),
	('36072559-1528-4645-a1a2-03c29b75326a', '2fe5cd26-6e6d-42fe-9157-903417faff45', '2015-01-01', 200, '2015 · ~200 staff', '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('e5828905-70b1-4fb9-a1f1-181500555cff', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '2008-01-01', 120, '2008 · ~120', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('0c554e20-5aa1-4e55-b96d-d2f2d1e6070e', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '2009-01-01', 165, '2009 · ~165', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('00a2fdf0-cb6a-4fa6-ae3e-1c01abdea926', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '2023-01-01', 1200, '2023 · ~1,200 (before Oct layoffs)', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('db79f67c-0914-4a93-94fe-b08cf6babfaf', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '2024-01-01', 850, '2024 · ~850 (after July layoffs)', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('5cf498f1-45d5-4e76-bce9-a676bd1bd9a3', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '2026-01-01', 500, '2026 · ~500 (after June layoffs, estimate)', 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('9ff40eab-1f9a-4b44-9b2c-8008abac9cbd', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '2002-01-01', 25, '2002 · ~25', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('87e50126-003d-468c-85b1-b5f6a2563a67', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '2005-01-01', 75, '2005 · ~75', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('d930fb7a-ac61-44e4-9e88-f424c0f7e70a', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '2007-01-01', 100, '2007 · 100+', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('9dafe8b7-ce64-48b0-8588-969dc00c8ead', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '2015-01-01', 250, '2015 · 250+', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('a7323099-1693-4cc0-95f5-7e2dd937a87e', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '2023-01-01', 470, '2023 · 470 (Sony headcount cap, per leaked email)', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('c542eca0-ce25-4911-935d-0462c865f678', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '2025-01-01', 450, '2025 · ~450', '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('40183798-0ecf-4a56-9fdc-d7a3b3676b78', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '2012-01-01', 108, '2012 · 108', '2107d776-ff4a-4326-aed8-259db779920d'),
	('e75d7759-921b-44b7-9bf6-3549f1dec7da', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '2024-01-01', 455, '2024 · 455', '2107d776-ff4a-4326-aed8-259db779920d'),
	('df699338-86e1-4047-9e1a-a2d5a76ec578', '74796b39-652b-4365-9f0f-e4cc3052e37b', '2008-01-01', 220, '2008 · ~220 (Rockstar North core GTA IV team; 1,000+ worldwide)', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('a8eb3230-e74e-4127-bc87-3dffae63c936', '74796b39-652b-4365-9f0f-e4cc3052e37b', '2013-01-01', 360, '2013 · ~360 (Rockstar North GTA V core team)', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('06f67049-80b5-4bf0-80f8-09a05b7aff63', '74796b39-652b-4365-9f0f-e4cc3052e37b', '2018-01-01', 650, '2018 · ~650 Rockstar North; 2,441 Rockstar-wide', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('60982223-8dec-4428-bc47-560418f8044d', '74796b39-652b-4365-9f0f-e4cc3052e37b', '2026-01-01', 4711, '2026 · 4,711 Rockstar-wide (12 offices)', 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('5bc8ec85-cf85-479c-9db8-12d6175c4a22', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '2009-01-01', 60, '2009 · ~60 (inFamous team)', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('281b7cde-d51c-4565-9214-ee8e7d0f835f', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '2010-01-01', 80, '2010 · <80', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('016aab6f-7810-40e3-8c3f-9de7460e07c0', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '2014-01-01', 110, '2014 · 110+ (Second Son team)', '810511a9-1cf6-499e-a67f-2e0fedd0b693'),
	('89c94c0b-5420-48cd-a477-d912ceedb888', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '2020-01-01', 160, '2020 · ~160', '810511a9-1cf6-499e-a67f-2e0fedd0b693');


--
-- Data for Name: studio_ownership; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.studio_ownership VALUES
	('d52e8413-7109-4de7-b936-b42aae5cc299', 'fcd07835-ae9d-460f-82a3-46e82132f7df', 'aaa883af-916b-466e-9316-d44fa452e35b', '2007-01-01', NULL, '6e17fa49-9546-4bdf-8ef6-c050dd5502b0'),
	('027c9d10-a568-4a9b-ada8-fd4ae45d2cc0', '2fe5cd26-6e6d-42fe-9157-903417faff45', '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', '2010-01-01', NULL, '6cea01bc-38d7-4e9c-a6cd-f13c03bbb7a8'),
	('89113e82-2c55-44fe-b41f-d600058b3c01', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '78e28d07-d2ea-4990-954a-080bcb8f1211', '2022-01-01', NULL, 'a22aee3b-62b8-4929-a122-21c56bd13bfe'),
	('c07548c4-4d6e-42b9-9041-b24d0b04b332', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '8303d36b-3952-4ce0-8358-197fa25fb1fe', '2003-01-01', '2023-10-01', '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('914fe3d9-0faf-4f9f-9909-ddd14e15f718', '3688634e-2946-4c08-8cd7-53b72cf2fd74', 'a1558113-33ef-4750-b91a-11ee5f9d1e0b', '2023-10-01', NULL, '33bab1e8-f70a-4aad-9f88-fcdedbd8b4fb'),
	('3f90d851-413c-4b30-a12e-66939f590663', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '78e28d07-d2ea-4990-954a-080bcb8f1211', '2019-01-01', NULL, '68666219-2e5e-44cd-94dc-f6665b512d91'),
	('aac59d0f-aec7-49eb-9076-8c71f41f6927', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '3ba9eaa9-d71a-4d41-8033-25c53c6d8d71', '2018-01-01', NULL, '2107d776-ff4a-4326-aed8-259db779920d'),
	('ded9e4b7-7691-4fb6-955c-da09c46a0fe0', '74796b39-652b-4365-9f0f-e4cc3052e37b', 'f04ff79d-89dc-40f8-b4b6-05dccc3ce0f0', '1999-01-01', NULL, 'ab37f427-8fe6-4cbe-9bca-6dd3c4670b65'),
	('0f46b957-5289-40c4-800d-5ba303c685d2', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '78e28d07-d2ea-4990-954a-080bcb8f1211', '2011-01-01', NULL, '810511a9-1cf6-499e-a67f-2e0fedd0b693');


--
-- Data for Name: studio_scores; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.studio_scores VALUES
	('77cc9e79-d61e-4534-865b-714a8e8f0e11', 'fcd07835-ae9d-460f-82a3-46e82132f7df', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('cd69e1da-c142-4fc9-ba31-b3846f61c7d4', '2fe5cd26-6e6d-42fe-9157-903417faff45', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('6fcdd71d-252f-4687-a97b-8d4fe2645217', '8aac8d3a-a521-498f-b625-6b4d05741955', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('36719583-ef52-4af1-9aac-f20752e796d7', '7c6943fc-70f0-4d62-8eae-e385b9f5ae96', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('c06f24a9-c1dd-40a1-8bfe-eff5c9b13e3d', '3688634e-2946-4c08-8cd7-53b72cf2fd74', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('eab623e6-d86b-49a8-9905-ed54680e89fd', '31f01ac6-3c9b-4502-8be5-f7da6bed550e', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('9b0d97ef-cae3-4e51-8ca7-36b2a16f2008', '7d363d74-cb00-420f-b239-6a1ea9226d5b', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('231a8936-60b2-4e7d-9b74-3152b1d48a91', '74796b39-652b-4365-9f0f-e4cc3052e37b', '2026-10-21 19:00:00-05', NULL, NULL, false),
	('8792a642-b342-4b52-86a2-f8d4eadcbc43', 'b55f72c6-f17a-4e3b-bd90-28376b0bce99', '2026-10-21 19:00:00-05', NULL, NULL, false);


--
-- Data for Name: studios; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.studios VALUES
	('fcd07835-ae9d-460f-82a3-46e82132f7df', 'bioware', 'BioWare', 'Edmonton, Canada', '1995-01-01', '2026-10-21', 'aaa883af-916b-466e-9316-d44fa452e35b', NULL, NULL),
	('2fe5cd26-6e6d-42fe-9157-903417faff45', 'the-coalition', 'The Coalition', 'Vancouver, Canada', '2010-01-01', NULL, '8f392c5a-5ca6-45cd-83d3-ab8fc8e16385', NULL, NULL),
	('8aac8d3a-a521-498f-b625-6b4d05741955', 'epic-games', 'Epic Games', NULL, NULL, NULL, NULL, NULL, NULL),
	('7c6943fc-70f0-4d62-8eae-e385b9f5ae96', 'bungie', 'Bungie', 'Seattle region (Bellevue), Washington, USA', '1991-01-01', NULL, '78e28d07-d2ea-4990-954a-080bcb8f1211', NULL, NULL),
	('3688634e-2946-4c08-8cd7-53b72cf2fd74', 'infinity-ward', 'Infinity Ward', 'Woodland Hills, Los Angeles, California, USA', '2002-01-01', NULL, 'a1558113-33ef-4750-b91a-11ee5f9d1e0b', NULL, NULL),
	('31f01ac6-3c9b-4502-8be5-f7da6bed550e', 'insomniac', 'Insomniac Games', 'Burbank, California, USA', '1994-01-01', NULL, '78e28d07-d2ea-4990-954a-080bcb8f1211', NULL, NULL),
	('7d363d74-cb00-420f-b239-6a1ea9226d5b', 'playground', 'Playground Games', 'Leamington Spa, England, UK', '2010-01-01', NULL, '3ba9eaa9-d71a-4d41-8033-25c53c6d8d71', NULL, NULL),
	('74796b39-652b-4365-9f0f-e4cc3052e37b', 'rockstar', 'Rockstar Games (Rockstar North)', 'Edinburgh, Scotland, UK (Rockstar North); New York City, USA (Rockstar Games HQ)', '1988-01-01', NULL, 'f04ff79d-89dc-40f8-b4b6-05dccc3ce0f0', NULL, NULL),
	('b55f72c6-f17a-4e3b-bd90-28376b0bce99', 'sucker-punch', 'Sucker Punch Productions', 'Bellevue, Washington, USA', '1997-01-01', NULL, '78e28d07-d2ea-4990-954a-080bcb8f1211', NULL, NULL);


--
-- Data for Name: weight_versions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.weight_versions VALUES
	('case-file-draft', '2026-10-01', '{"bands": {"Hit": [80, 100], "Flop": [0, 39], "Mixed": [40, 59], "Solid": [60, 79]}, "title": "Case file draft", "studio": {"priorScore": 50, "priorWeight": 2, "halfLifeYears": 5}, "signals": {"dev_turmoil": 0.2, "team_genre_fit": 0.1, "veteran_exodus": 0.2, "audience_stance": 0.1, "franchise_drift": 0.15, "messaging_over_story": 0.15, "publisher_interference": 0.1}, "success": {"owner_reviews": 0.2, "critic_reception": 0.25, "player_retention": 0.1, "studio_aftermath": 0.2, "commercial_performance": 0.25}, "formulas": {"studio": "Studio = (Σ w_i × S_i + k × 50) / (Σ w_i + k). w_i = 0.5 ^ (age_i / 5 years). k = 2.", "flopRisk": "Flop Risk = 10 × Σ(w_i × s_i). Each s_i is from 0 to 10. The weights in the version sum to 1.", "liveRisk": "Live Risk(t) = (1 − α_t) × Flop Risk at launch + α_t × (100 − Success Score at t). α_t = 0.5 + 0.5 × (t / 180 days). t is clamped to 0–180.", "rounding": "Flop Risk is rounded with Math.round (half away from zero for positive numbers), which is what the case-file scorer does. The spec does not name a rounding rule. Success Score, Live Risk, and Studio Success Score stay unrounded.", "successScore": "Success Score = Σ(w_i × c_i). Each component is on a 0–100 scale. A missing component blocks the score."}, "liveRisk": {"lockDays": 180, "alphaAtLock": 1, "alphaAtLaunch": 0.5}, "guardrails": [{"name": "Named people", "rule": "Claims about named people (departures, layoffs, firings) need an official statement or two independent outlets. Otherwise they stay Unconfirmed and do not move the score."}, {"name": "Judgment cap", "rule": "Franchise Drift, Messaging Over Story, and Audience Stance move at most 2 points out of 10 per update."}, {"name": "Sentiment spikes", "rule": "Review bombs and sudden hype are flagged. The spec says to discount them and does not give a discount factor, so the flag does not change the number."}, {"name": "Big move", "rule": "A Flop Risk change of more than 10 points in one update is a Big Move."}, {"name": "Wording", "rule": "Claims are written as reported, not as GGMetric''s own assertion."}], "signalMeta": {"dev_turmoil": {"name": "Dev Turmoil", "type": "Objective", "measures": "Restarts, scrapped versions, engine switches, genre pivots, or a rushed schedule."}, "team_genre_fit": {"name": "Team-Genre Fit", "type": "Objective", "measures": "Whether the people in charge have shipped this kind of game for this audience."}, "veteran_exodus": {"name": "Veteran Exodus", "type": "Objective", "measures": "How many of the creative leads who built the franchise or studio identity are gone."}, "audience_stance": {"name": "Audience Stance", "type": "Judgment", "measures": "How the studio and its leads talk about the core audience and handle criticism."}, "franchise_drift": {"name": "Franchise Drift", "type": "Judgment", "measures": "How far tone, art style, mechanics, and lore move from what fans came for."}, "messaging_over_story": {"name": "Messaging Over Story", "type": "Judgment", "measures": "Writing and marketing that lead with talking points over character, plot, and setting."}, "publisher_interference": {"name": "Publisher Interference", "type": "Mixed", "measures": "The case files call this Publisher Pressure: live-service mandates, forced dates, monetization demands from above. The 0–10 inputs are stored under Publisher Interference and are not rescaled."}}, "successGap": "The case files assigned outcome bands (Hit, Solid, Mixed, Flop, or Pending for E-Day). They did not score the five Success Score components on a 0–100 scale. Success Score and Live Risk are blank. The outcome band is the case file''s grade, not a Success Score band.", "signalOrder": ["veteran_exodus", "dev_turmoil", "publisher_interference", "franchise_drift", "messaging_over_story", "audience_stance", "team_genre_fit"], "successMeta": {"owner_reviews": {"name": "Owner reviews", "measures": "Steam owner reviews plus platform user scores, weighted by volume."}, "critic_reception": {"name": "Critic reception", "measures": "OpenCritic average. Metacritic is kept as a linked reference. The case files report Metacritic only."}, "player_retention": {"name": "Player retention", "measures": "Concurrent players at 30 and 90 days as a share of the launch peak."}, "studio_aftermath": {"name": "Studio aftermath", "measures": "Sequel or DLC greenlit moves it up. Layoffs, cancelled DLC, leadership exits, and closure move it down."}, "commercial_performance": {"name": "Commercial performance", "measures": "Sales versus the publisher''s stated target, otherwise versus the previous entry or comparable games."}}, "flopRiskBands": {"Hit": [0, 20], "Flop": [61, 100], "Mixed": [41, 60], "Solid": [21, 40]}, "studioFlopRisk": {"gap": "Studio Flop Risk is described as the studio-level read of Veteran Exodus, Dev Turmoil, Publisher Interference, and Audience Stance. No weights are given for combining those four, and the case files did not enter a vector separate from each game. The number is left blank.", "formula": null, "signals": ["veteran_exodus", "dev_turmoil", "publisher_interference", "audience_stance"]}, "legacyPredictionBands": {"Safe Bet": [0, 30], "Coin Flip": [31, 55], "Flop Watch": [56, 100], "correctRule": "In the case files, Safe Bet counted as correct for Hit or Solid, Coin Flip for Solid or Mixed, and Flop Watch for Mixed or Flop. That ledger rule is not the version-1 band match."}}', 'Weights and seven signals copied from the BioWare and Coalition case files. The case files call the third signal Publisher Pressure; it is stored as Publisher Interference with the same 0–10 inputs. The case files do not date this rubric. This row is ordered before version 1. Bands are Hit, Solid, Mixed, and Flop. Flop Risk integers are the case-file rounded totals. Public Sentiment is not in this version.'),
	('v1', '2026-10-22', '{"gap": {"summary": "Version 1 was not applied to these games. Public Sentiment has no case-file value, and the formula returns no score when a weighted signal is missing. The figures below are what version 1 would publish if that missing signal were forced to 0. They are not the scores on the game pages.", "examples": [{"slug": "baldurs-gate", "title": "Baldur''s Gate", "caseFileFlopRisk": 11, "version1IfPublicSentimentZero": 10}, {"slug": "baldurs-gate-ii", "title": "Baldur''s Gate II", "caseFileFlopRisk": 3, "version1IfPublicSentimentZero": 3}, {"slug": "knights-of-the-old-republic", "title": "Knights of the Old Republic", "caseFileFlopRisk": 12, "version1IfPublicSentimentZero": 11}, {"slug": "jade-empire", "title": "Jade Empire", "caseFileFlopRisk": 14, "version1IfPublicSentimentZero": 13}, {"slug": "mass-effect", "title": "Mass Effect", "caseFileFlopRisk": 15, "version1IfPublicSentimentZero": 14}, {"slug": "dragon-age-origins", "title": "Dragon Age: Origins", "caseFileFlopRisk": 17, "version1IfPublicSentimentZero": 15}, {"slug": "mass-effect-2", "title": "Mass Effect 2", "caseFileFlopRisk": 13, "version1IfPublicSentimentZero": 12}, {"slug": "dragon-age-ii", "title": "Dragon Age II", "caseFileFlopRisk": 49, "version1IfPublicSentimentZero": 45}, {"slug": "mass-effect-3", "title": "Mass Effect 3", "caseFileFlopRisk": 35, "version1IfPublicSentimentZero": 32}, {"slug": "dragon-age-inquisition", "title": "Dragon Age: Inquisition", "caseFileFlopRisk": 34, "version1IfPublicSentimentZero": 30}, {"slug": "mass-effect-andromeda", "title": "Mass Effect: Andromeda", "caseFileFlopRisk": 61, "version1IfPublicSentimentZero": 55}, {"slug": "anthem", "title": "Anthem", "caseFileFlopRisk": 58, "version1IfPublicSentimentZero": 53}, {"slug": "dragon-age-the-veilguard", "title": "Dragon Age: The Veilguard", "caseFileFlopRisk": 82, "version1IfPublicSentimentZero": 74}, {"slug": "gears-of-war-ultimate-edition", "title": "Gears of War: Ultimate Edition", "caseFileFlopRisk": 16, "version1IfPublicSentimentZero": 14}, {"slug": "gears-of-war-4", "title": "Gears of War 4", "caseFileFlopRisk": 29, "version1IfPublicSentimentZero": 26}, {"slug": "gears-5", "title": "Gears 5", "caseFileFlopRisk": 39, "version1IfPublicSentimentZero": 35}, {"slug": "gears-tactics", "title": "Gears Tactics", "caseFileFlopRisk": 34, "version1IfPublicSentimentZero": 31}, {"slug": "gears-of-war-reloaded", "title": "Gears of War: Reloaded", "caseFileFlopRisk": 35, "version1IfPublicSentimentZero": 32}, {"slug": "gears-of-war-e-day", "title": "Gears of War: E-Day", "caseFileFlopRisk": 43, "version1IfPublicSentimentZero": 39}]}, "bands": {"Hit": [80, 100], "Flop": [0, 39], "Mixed": [40, 59], "Solid": [60, 79]}, "title": "Version 1", "studio": {"priorScore": 50, "priorWeight": 2, "halfLifeYears": 5}, "signals": {"dev_turmoil": 0.18, "team_genre_fit": 0.09, "veteran_exodus": 0.18, "audience_stance": 0.09, "franchise_drift": 0.13, "public_sentiment": 0.1, "messaging_over_story": 0.13, "publisher_interference": 0.1}, "success": {"owner_reviews": 0.2, "critic_reception": 0.25, "player_retention": 0.1, "studio_aftermath": 0.2, "commercial_performance": 0.25}, "formulas": {"studio": "Studio = (Σ w_i × S_i + k × 50) / (Σ w_i + k). w_i = 0.5 ^ (age_i / 5 years). k = 2.", "flopRisk": "Flop Risk = 10 × Σ(w_i × s_i). Each s_i is from 0 to 10. The weights in the version sum to 1.", "liveRisk": "Live Risk(t) = (1 − α_t) × Flop Risk at launch + α_t × (100 − Success Score at t). α_t = 0.5 + 0.5 × (t / 180 days). t is clamped to 0–180.", "rounding": "Flop Risk is rounded with Math.round (half away from zero for positive numbers), which is what the case-file scorer does. The spec does not name a rounding rule. Success Score, Live Risk, and Studio Success Score stay unrounded.", "successScore": "Success Score = Σ(w_i × c_i). Each component is on a 0–100 scale. A missing component blocks the score."}, "liveRisk": {"lockDays": 180, "alphaAtLock": 1, "alphaAtLaunch": 0.5}, "guardrails": [{"name": "Named people", "rule": "Claims about named people (departures, layoffs, firings) need an official statement or two independent outlets. Otherwise they stay Unconfirmed and do not move the score."}, {"name": "Judgment cap", "rule": "Franchise Drift, Messaging Over Story, and Audience Stance move at most 2 points out of 10 per update."}, {"name": "Sentiment spikes", "rule": "Review bombs and sudden hype are flagged. The spec says to discount them and does not give a discount factor, so the flag does not change the number."}, {"name": "Big move", "rule": "A Flop Risk change of more than 10 points in one update is a Big Move."}, {"name": "Wording", "rule": "Claims are written as reported, not as GGMetric''s own assertion."}], "signalMeta": {"dev_turmoil": {"name": "Dev Turmoil", "type": "Objective", "measures": "Restarts, scrapped versions, engine switches, genre pivots, delays, outsourcing churn."}, "team_genre_fit": {"name": "Team-Genre Fit", "type": "Objective", "measures": "Whether the people building it have shipped this kind of game."}, "veteran_exodus": {"name": "Veteran Exodus", "type": "Objective", "measures": "Share of the franchise''s or studio''s creative leads who are gone."}, "audience_stance": {"name": "Audience Stance", "type": "Judgment", "measures": "What the studio, its leads, and official accounts publicly say about the core audience and criticism."}, "franchise_drift": {"name": "Franchise Drift", "type": "Judgment", "measures": "How far tone, art style, mechanics, and lore move from what fans came for."}, "public_sentiment": {"name": "Public Sentiment", "type": "Measured", "measures": "Trailer reaction, Steam followers and wishlist trend, forum and social volume and tone, preorder rank."}, "messaging_over_story": {"name": "Messaging Over Story", "type": "Judgment", "measures": "Writing and marketing that lead with talking points over character, plot, and setting."}, "publisher_interference": {"name": "Publisher Interference", "type": "Mixed", "measures": "Mandate flips (live-service and back), forced dates, unrealistic targets. Ownership alone adds nothing."}}, "successGap": "The case files assigned outcome bands (Hit, Solid, Mixed, Flop, or Pending for E-Day). They did not score the five Success Score components on a 0–100 scale. Success Score and Live Risk are blank. The outcome band is the case file''s grade, not a Success Score band.", "signalOrder": ["veteran_exodus", "dev_turmoil", "publisher_interference", "franchise_drift", "messaging_over_story", "audience_stance", "team_genre_fit", "public_sentiment"], "successMeta": {"owner_reviews": {"name": "Owner reviews", "measures": "Steam owner reviews plus platform user scores, weighted by volume."}, "critic_reception": {"name": "Critic reception", "measures": "OpenCritic average. Metacritic is kept as a linked reference. The case files report Metacritic only."}, "player_retention": {"name": "Player retention", "measures": "Concurrent players at 30 and 90 days as a share of the launch peak."}, "studio_aftermath": {"name": "Studio aftermath", "measures": "Sequel or DLC greenlit moves it up. Layoffs, cancelled DLC, leadership exits, and closure move it down."}, "commercial_performance": {"name": "Commercial performance", "measures": "Sales versus the publisher''s stated target, otherwise versus the previous entry or comparable games."}}, "flopRiskBands": {"Hit": [0, 20], "Flop": [61, 100], "Mixed": [41, 60], "Solid": [21, 40]}, "studioFlopRisk": {"gap": "Studio Flop Risk is described as the studio-level read of Veteran Exodus, Dev Turmoil, Publisher Interference, and Audience Stance. No weights are given for combining those four, and the case files did not enter a vector separate from each game. The number is left blank.", "formula": null, "signals": ["veteran_exodus", "dev_turmoil", "publisher_interference", "audience_stance"]}}', 'Version 1, captured with the product spec on October 22, 2026. Public Sentiment is the eighth signal. Publisher Pressure is renamed Publisher Interference. Bands are Hit, Solid, Mixed, and Flop for both Success Score and Flop Risk. BioWare and Coalition snapshots stay on the draft weights because those files did not score Public Sentiment. Later case files that entered Public Sentiment are scored on this version.');


--
-- Name: articles articles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_pkey PRIMARY KEY (id);


--
-- Name: articles articles_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_slug_key UNIQUE (slug);


--
-- Name: award_changes award_changes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.award_changes
    ADD CONSTRAINT award_changes_pkey PRIMARY KEY (id);


--
-- Name: award_snapshots award_snapshots_period_kind_period_key_category_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.award_snapshots
    ADD CONSTRAINT award_snapshots_period_kind_period_key_category_key UNIQUE (period_kind, period_key, category);


--
-- Name: award_snapshots award_snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.award_snapshots
    ADD CONSTRAINT award_snapshots_pkey PRIMARY KEY (id);


--
-- Name: badges badges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges
    ADD CONSTRAINT badges_pkey PRIMARY KEY (id);


--
-- Name: corrections corrections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.corrections
    ADD CONSTRAINT corrections_pkey PRIMARY KEY (id);


--
-- Name: eras eras_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eras
    ADD CONSTRAINT eras_pkey PRIMARY KEY (id);


--
-- Name: event_sources event_sources_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_sources
    ADD CONSTRAINT event_sources_pkey PRIMARY KEY (event_id, source_id);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: games games_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.games
    ADD CONSTRAINT games_pkey PRIMARY KEY (id);


--
-- Name: games games_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.games
    ADD CONSTRAINT games_slug_key UNIQUE (slug);


--
-- Name: ingest_runs ingest_runs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ingest_runs
    ADD CONSTRAINT ingest_runs_pkey PRIMARY KEY (id);


--
-- Name: ingest_schedule ingest_schedule_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ingest_schedule
    ADD CONSTRAINT ingest_schedule_pkey PRIMARY KEY (id);


--
-- Name: metrics metrics_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metrics
    ADD CONSTRAINT metrics_pkey PRIMARY KEY (id);


--
-- Name: page_views page_views_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.page_views
    ADD CONSTRAINT page_views_pkey PRIMARY KEY (entity_type, entity_id, day);


--
-- Name: people people_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people
    ADD CONSTRAINT people_pkey PRIMARY KEY (id);


--
-- Name: people people_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people
    ADD CONSTRAINT people_slug_key UNIQUE (slug);


--
-- Name: publishers publishers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publishers
    ADD CONSTRAINT publishers_pkey PRIMARY KEY (id);


--
-- Name: publishers publishers_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publishers
    ADD CONSTRAINT publishers_slug_key UNIQUE (slug);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: score_snapshots score_snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_snapshots
    ADD CONSTRAINT score_snapshots_pkey PRIMARY KEY (id);


--
-- Name: signal_scores signal_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signal_scores
    ADD CONSTRAINT signal_scores_pkey PRIMARY KEY (id);


--
-- Name: signal_scores signal_scores_snapshot_id_signal_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signal_scores
    ADD CONSTRAINT signal_scores_snapshot_id_signal_key UNIQUE (snapshot_id, signal);


--
-- Name: sources sources_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sources
    ADD CONSTRAINT sources_pkey PRIMARY KEY (id);


--
-- Name: studio_headcount studio_headcount_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_headcount
    ADD CONSTRAINT studio_headcount_pkey PRIMARY KEY (id);


--
-- Name: studio_ownership studio_ownership_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_ownership
    ADD CONSTRAINT studio_ownership_pkey PRIMARY KEY (id);


--
-- Name: studio_scores studio_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_scores
    ADD CONSTRAINT studio_scores_pkey PRIMARY KEY (id);


--
-- Name: studios studios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studios
    ADD CONSTRAINT studios_pkey PRIMARY KEY (id);


--
-- Name: studios studios_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studios
    ADD CONSTRAINT studios_slug_key UNIQUE (slug);


--
-- Name: weight_versions weight_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.weight_versions
    ADD CONSTRAINT weight_versions_pkey PRIMARY KEY (id);


--
-- Name: award_changes_period_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX award_changes_period_idx ON public.award_changes USING btree (period_kind, period_key, category, created_at);


--
-- Name: events_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_date_idx ON public.events USING btree (date);


--
-- Name: events_game_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_game_idx ON public.events USING btree (game_id);


--
-- Name: events_studio_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_studio_idx ON public.events USING btree (studio_id);


--
-- Name: games_studio_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX games_studio_idx ON public.games USING btree (studio_id);


--
-- Name: metrics_game_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX metrics_game_idx ON public.metrics USING btree (game_id);


--
-- Name: snapshots_game_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX snapshots_game_idx ON public.score_snapshots USING btree (game_id, created_at);


--
-- Name: score_snapshots score_snapshots_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER score_snapshots_append_only BEFORE DELETE OR UPDATE ON public.score_snapshots FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();


--
-- Name: signal_scores signal_scores_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER signal_scores_append_only BEFORE DELETE OR UPDATE ON public.signal_scores FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();


--
-- Name: studio_scores studio_scores_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER studio_scores_append_only BEFORE DELETE OR UPDATE ON public.studio_scores FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();


--
-- Name: articles articles_game_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_game_id_fkey FOREIGN KEY (game_id) REFERENCES public.games(id);


--
-- Name: articles articles_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: badges badges_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges
    ADD CONSTRAINT badges_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id);


--
-- Name: corrections corrections_snapshot_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.corrections
    ADD CONSTRAINT corrections_snapshot_id_fkey FOREIGN KEY (snapshot_id) REFERENCES public.score_snapshots(id);


--
-- Name: eras eras_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eras
    ADD CONSTRAINT eras_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: event_sources event_sources_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_sources
    ADD CONSTRAINT event_sources_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id);


--
-- Name: event_sources event_sources_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_sources
    ADD CONSTRAINT event_sources_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);


--
-- Name: events events_game_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_game_id_fkey FOREIGN KEY (game_id) REFERENCES public.games(id);


--
-- Name: events events_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: games games_publisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.games
    ADD CONSTRAINT games_publisher_id_fkey FOREIGN KEY (publisher_id) REFERENCES public.publishers(id);


--
-- Name: games games_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.games
    ADD CONSTRAINT games_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: metrics metrics_game_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metrics
    ADD CONSTRAINT metrics_game_id_fkey FOREIGN KEY (game_id) REFERENCES public.games(id);


--
-- Name: metrics metrics_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metrics
    ADD CONSTRAINT metrics_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);


--
-- Name: roles roles_game_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_game_id_fkey FOREIGN KEY (game_id) REFERENCES public.games(id);


--
-- Name: roles roles_person_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_person_id_fkey FOREIGN KEY (person_id) REFERENCES public.people(id);


--
-- Name: roles roles_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);


--
-- Name: roles roles_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: score_snapshots score_snapshots_game_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_snapshots
    ADD CONSTRAINT score_snapshots_game_id_fkey FOREIGN KEY (game_id) REFERENCES public.games(id);


--
-- Name: score_snapshots score_snapshots_weight_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_snapshots
    ADD CONSTRAINT score_snapshots_weight_version_id_fkey FOREIGN KEY (weight_version_id) REFERENCES public.weight_versions(id);


--
-- Name: signal_scores signal_scores_snapshot_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signal_scores
    ADD CONSTRAINT signal_scores_snapshot_id_fkey FOREIGN KEY (snapshot_id) REFERENCES public.score_snapshots(id);


--
-- Name: studio_headcount studio_headcount_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_headcount
    ADD CONSTRAINT studio_headcount_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);


--
-- Name: studio_headcount studio_headcount_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_headcount
    ADD CONSTRAINT studio_headcount_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: studio_ownership studio_ownership_publisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_ownership
    ADD CONSTRAINT studio_ownership_publisher_id_fkey FOREIGN KEY (publisher_id) REFERENCES public.publishers(id);


--
-- Name: studio_ownership studio_ownership_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_ownership
    ADD CONSTRAINT studio_ownership_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);


--
-- Name: studio_ownership studio_ownership_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_ownership
    ADD CONSTRAINT studio_ownership_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: studio_scores studio_scores_studio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studio_scores
    ADD CONSTRAINT studio_scores_studio_id_fkey FOREIGN KEY (studio_id) REFERENCES public.studios(id);


--
-- Name: studios studios_current_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.studios
    ADD CONSTRAINT studios_current_owner_id_fkey FOREIGN KEY (current_owner_id) REFERENCES public.publishers(id);


--
-- PostgreSQL database dump complete
--

\unrestrict SJsolwEWIkGXSa2UwL96UwQVLU2OdR4yVgMpzck8oM2A7PPbt4NlahYOkMscD9d

