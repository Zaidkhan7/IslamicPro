-- Islamic App — initial schema (Supabase / Postgres)
-- Apply with: supabase db push   (see docs/SETUP.md)
--
-- Principles
--  * Offline-first: the device is the source of truth for settings; the server
--    stores a synced copy so users can restore on a new device.
--  * Privacy: precise location is NEVER stored. Only an optional coarse
--    country code is kept for regional defaults.
--  * Every user table has Row Level Security: a user can only touch their rows.
--  * Religious content tables carry source + scholar-review metadata, and only
--    'approved' rows are readable by the app.

create extension if not exists "pgcrypto";

-- ───────────────────────── Users ─────────────────────────
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text,
  language      text check (char_length(language) <= 10),
  country_code  char(2),
  is_premium    boolean not null default false,          -- set only by the billing webhook (service role)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Opaque JSON blob of app settings (theme, prayer method, alerts...). Versioned for migrations.
create table public.user_settings (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  version     int not null default 1,
  settings    jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ───────────────────────── Quran progress ─────────────────────────
create table public.quran_bookmarks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  surah       smallint not null check (surah between 1 and 114),
  ayah        smallint not null check (ayah between 1 and 286),
  note        text check (char_length(note) <= 2000),
  created_at  timestamptz not null default now(),
  unique (user_id, surah, ayah)
);

create table public.quran_reading_progress (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  surah       smallint not null check (surah between 1 and 114),
  ayah        smallint not null check (ayah between 1 and 286),
  updated_at  timestamptz not null default now()
);

-- ───────────────────────── Habits ─────────────────────────
create table public.prayer_logs (
  user_id     uuid not null references auth.users (id) on delete cascade,
  day         date not null,
  prayer      text not null check (prayer in ('fajr','dhuhr','asr','maghrib','isha')),
  status      text not null check (status in ('on_time','late','missed','qada')),
  updated_at  timestamptz not null default now(),
  primary key (user_id, day, prayer)
);

create table public.tasbih_totals (
  user_id     uuid not null references auth.users (id) on delete cascade,
  dhikr_id    text not null,
  total       bigint not null default 0 check (total >= 0),
  updated_at  timestamptz not null default now(),
  primary key (user_id, dhikr_id)
);

-- ───────────────────────── Reviewed religious content ─────────────────────────
create type public.review_status as enum ('draft', 'pending', 'approved', 'rejected');

create table public.scholar_reviewers (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  credentials  text not null,
  active       boolean not null default true
);

create table public.content_adhkar (
  id               text primary key,
  category         text not null,
  sort_order       int not null default 0,
  arabic           text not null,
  transliteration  text,
  translations     jsonb not null default '{}'::jsonb,   -- {"en": "...", "ur": "..."}
  repeat_count     int not null default 1 check (repeat_count > 0),
  source_refs      text[] not null check (cardinality(source_refs) > 0),
  review_status    public.review_status not null default 'draft',
  reviewed_by      uuid references public.scholar_reviewers (id),
  reviewed_at      timestamptz,
  content_version  int not null default 1,
  updated_at       timestamptz not null default now(),
  constraint approved_needs_reviewer check (review_status <> 'approved' or (reviewed_by is not null and reviewed_at is not null))
);

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.profiles               enable row level security;
alter table public.user_settings          enable row level security;
alter table public.quran_bookmarks        enable row level security;
alter table public.quran_reading_progress enable row level security;
alter table public.prayer_logs            enable row level security;
alter table public.tasbih_totals          enable row level security;
alter table public.scholar_reviewers      enable row level security;
alter table public.content_adhkar         enable row level security;

create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
-- Users may edit only these columns; is_premium is writable solely by the service role (billing webhook).
revoke update on public.profiles from authenticated, anon;
grant update (display_name, language, country_code) on public.profiles to authenticated;

do $$
declare t text;
begin
  foreach t in array array['user_settings','quran_bookmarks','quran_reading_progress','prayer_logs','tasbih_totals'] loop
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- App users can read only approved content; writes happen via the admin CMS (service role).
create policy "approved content readable" on public.content_adhkar for select using (review_status = 'approved');
create policy "reviewers readable" on public.scholar_reviewers for select using (active);

-- ───────────────────────── Triggers ─────────────────────────
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch       before update on public.profiles       for each row execute function public.touch_updated_at();
create trigger user_settings_touch  before update on public.user_settings  for each row execute function public.touch_updated_at();
create trigger content_adhkar_touch before update on public.content_adhkar for each row execute function public.touch_updated_at();

-- Create a profile row on sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
