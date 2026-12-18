-- Portico — concept project. Core schema.

create type public.app_role as enum ('client', 'admin');
create type public.request_status as enum ('new', 'in_review', 'awaiting_payment', 'paid', 'done', 'payment_failed');
create type public.ai_state as enum ('pending', 'done', 'skipped', 'failed', 'rate_limited');
create type public.service_kind as enum ('legal', 'creative', 'advisory', 'other');

-- ── Profiles ────────────────────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text check (char_length(full_name) <= 120),
  company     text check (char_length(company) <= 120),
  role        public.app_role not null default 'client',
  created_at  timestamptz not null default now()
);

-- ── Requests (intake) ───────────────────────────────────────────────────
create sequence public.request_ref_seq start 100;

create table public.requests (
  id                 uuid primary key default gen_random_uuid(),
  ref                text not null unique default ('REQ-' || lpad(nextval('public.request_ref_seq')::text, 4, '0')),
  user_id            uuid references auth.users (id) on delete set null,
  name               text not null check (char_length(name) between 2 and 120),
  email              text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  company            text check (char_length(company) <= 120),
  service            public.service_kind not null default 'other',
  budget             text check (char_length(budget) <= 40),
  message            text not null check (char_length(message) between 20 and 4000),
  status             public.request_status not null default 'new',
  -- written by the triage Edge Function
  ai_state           public.ai_state not null default 'pending',
  ai_title           text check (char_length(ai_title) <= 90),
  ai_summary         text check (char_length(ai_summary) <= 600),
  ai_category        text,
  ai_urgency         text check (ai_urgency in ('low', 'normal', 'high')),
  ai_confidence      numeric(3, 2) check (ai_confidence between 0 and 1),
  ai_model           text,
  ai_at              timestamptz,
  -- billing
  price_cents        integer check (price_cents between 100 and 5000000),
  currency           text not null default 'usd' check (currency ~ '^[a-z]{3}$'),
  stripe_session_id  text unique,
  paid_at            timestamptz,
  -- bookkeeping
  ip_hash            text,
  first_reply_at     timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index requests_user_id_idx on public.requests (user_id);
create index requests_email_idx on public.requests (lower(email));
create index requests_created_at_idx on public.requests (created_at desc);
create index requests_status_idx on public.requests (status);
create index requests_ip_hash_idx on public.requests (ip_hash, created_at);

-- ── Journal articles ────────────────────────────────────────────────────
create table public.articles (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 96),
  title         text not null check (char_length(title) between 3 and 140),
  dek           text check (char_length(dek) <= 240),
  topic         text not null default 'Operations' check (char_length(topic) <= 40),
  body          text not null default '' check (char_length(body) <= 60000),
  read_minutes  integer generated always as (greatest(1, round(array_length(regexp_split_to_array(trim(body), '\s+'), 1) / 220.0)::integer)) stored,
  published     boolean not null default false,
  published_at  timestamptz,
  author_id     uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index articles_published_idx on public.articles (published, published_at desc);

-- ── Service-role-only tables ────────────────────────────────────────────
create table public.ai_usage (
  day     date not null default current_date,
  bucket  text not null,
  count   integer not null default 0,
  primary key (day, bucket)
);

create table public.stripe_events (
  id           text primary key,
  type         text not null,
  received_at  timestamptz not null default now()
);

create table public.heartbeat (
  id       integer primary key default 1 check (id = 1),
  beat_at  timestamptz not null default now(),
  source   text
);
insert into public.heartbeat (id, source) values (1, 'migration');
