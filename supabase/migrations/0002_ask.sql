-- AI Deen: the texts it may answer from, how they are searched, and daily limits.
--
--  * Questions and answers are NOT stored, unless the user reports an answer.
--  * Sources, limits and search are used only by the `ask` Edge Function (service role).

create table public.ask_sources (
  id       text primary key,                                   -- 'quran:2:183' or 'hadith:1751'
  kind     text not null check (kind in ('quran', 'hadith')),
  body     text not null,                                      -- what the AI reads (English)
  content  jsonb not null default '{}'::jsonb,                 -- hadith as published, by language, for the app to show
  search   tsvector not null
);
create index ask_sources_search on public.ask_sources using gin (search);

-- In how many sources each word occurs, so that rare words count for more. Filled by the seed.
create table public.ask_words (
  word     text primary key,
  sources  int not null
);

create table public.ask_usage (
  user_id  uuid not null references auth.users (id) on delete cascade,
  day      date not null,
  count    int not null default 0,
  primary key (user_id, day)
);
create table public.ask_totals (
  day      date primary key,
  count    int not null default 0
);

-- Answers users report as wrong or harmful, for a scholar to review.
create table public.ask_reports (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question    text not null check (char_length(question) <= 2000),
  answer      text not null check (char_length(answer) <= 20000),
  sources     text[] not null default '{}' check (cardinality(sources) <= 100),
  created_at  timestamptz not null default now()
);

alter table public.ask_sources enable row level security;
alter table public.ask_words   enable row level security;
alter table public.ask_usage   enable row level security;
alter table public.ask_totals  enable row level security;
alter table public.ask_reports enable row level security;
create policy "report an answer" on public.ask_reports for insert to authenticated with check (user_id = auth.uid());

-- Finds the sources that best match any of the words, rare words counting for more.
create function public.search_ask_sources(query text, only_kind text, max_results int)
returns table (id text, body text, content jsonb)
language sql stable set search_path = public as $$
  with words as (
    select w.word, ln(1 + (select count(*) from ask_sources)::numeric / w.sources) as weight,
           quote_literal(w.word)::tsquery as q
    from unnest(tsvector_to_array(to_tsvector('english', query))) u(word)
    join ask_words w on w.word = u.word
  ),
  hits as (
    select s.id, sum(w.weight * (1 + ts_rank('{0.2,0.4,0.6,1}', s.search, w.q, 1))) as score
    from words w join ask_sources s on s.search @@ w.q
    where only_kind is null or s.kind = only_kind
    group by s.id
    order by score desc, s.id
    limit least(max_results, 20)
  )
  select s.id, s.body, s.content from hits h join ask_sources s using (id) order by h.score desc, h.id;
$$;

-- Counts one question. Returns how many are left today, or -1 (user limit) or -2 (everyone's limit).
create function public.take_ask(for_user uuid, user_limit int, total_limit int)
returns int language plpgsql set search_path = public as $$
declare
  today date := (now() at time zone 'utc')::date;
  used int;
  total int;
begin
  insert into ask_totals as t (day, count) values (today, 1)
    on conflict (day) do update set count = t.count + 1 returning t.count into total;
  insert into ask_usage as u (user_id, day, count) values (for_user, today, 1)
    on conflict (user_id, day) do update set count = u.count + 1 returning u.count into used;
  if used > user_limit or total > total_limit then
    perform give_back_ask(for_user);
    return case when used > user_limit then -1 else -2 end;
  end if;
  return user_limit - used;
end $$;

-- Undoes take_ask when no answer could be given.
create function public.give_back_ask(for_user uuid)
returns void language sql set search_path = public as $$
  update ask_usage set count = greatest(count - 1, 0) where user_id = for_user and day = (now() at time zone 'utc')::date;
  update ask_totals set count = greatest(count - 1, 0) where day = (now() at time zone 'utc')::date;
$$;

revoke all on public.ask_sources, public.ask_words, public.ask_usage, public.ask_totals, public.ask_reports from anon, authenticated;
grant insert (question, answer, sources) on public.ask_reports to authenticated;
revoke execute on function public.search_ask_sources(text, text, int), public.take_ask(uuid, int, int), public.give_back_ask(uuid)
  from public, anon, authenticated;
grant all on public.ask_sources, public.ask_words, public.ask_usage, public.ask_totals, public.ask_reports to service_role;
grant execute on function public.search_ask_sources(text, text, int), public.take_ask(uuid, int, int), public.give_back_ask(uuid) to service_role;
