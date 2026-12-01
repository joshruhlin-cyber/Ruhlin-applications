-- Qwirkle Scorekeeper — Supabase schema
-- Paste this whole file into the Supabase SQL Editor and click Run (once).
-- Safe to re-run. It only adds the qwirkle_games table and two functions,
-- so it can live in the same project as Step Squad without touching it.
--
-- Each game is one row: a short join code plus the whole game as JSON.
-- No sign-in is needed, so anyone who knows a game's code can read and update it.
-- That's fine for a family game night. Nothing personal is stored beyond first names.

create table if not exists public.qwirkle_games (
  code       text primary key check (code ~ '^[A-Z0-9]{4,8}$'),
  state      jsonb not null,
  version    int  not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.qwirkle_games enable row level security;

-- Anyone can read a game (needed to join by code and for live updates).
drop policy if exists "qwirkle games are readable" on public.qwirkle_games;
create policy "qwirkle games are readable"
  on public.qwirkle_games for select
  to anon, authenticated
  using (true);

-- There are no insert/update/delete policies, so writes go only through these functions.

-- Create a game. Fails with a unique-violation if the code is already taken (the app retries with a new one).
create or replace function public.qwirkle_create(p_code text, p_state jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
begin
  if pg_column_size(p_state) > 200000 then
    raise exception 'game state too large';
  end if;
  -- Tidy up games nobody has touched in a month.
  delete from qwirkle_games where updated_at < now() - interval '30 days';
  insert into qwirkle_games (code, state) values (upper(p_code), p_state);
  return 1;
end;
$$;

-- Save a game only if nobody else saved since we last read it (compare-and-swap).
-- Returns the new version, or null if someone else got there first (the app re-reads and retries).
create or replace function public.qwirkle_save(p_code text, p_version int, p_state jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  new_version int;
begin
  if pg_column_size(p_state) > 200000 then
    raise exception 'game state too large';
  end if;
  update qwirkle_games
     set state = p_state, version = version + 1, updated_at = now()
   where code = upper(p_code) and version = p_version
  returning version into new_version;
  return new_version;
end;
$$;

revoke all on function public.qwirkle_create(text, jsonb) from public;
revoke all on function public.qwirkle_save(text, int, jsonb) from public;
grant execute on function public.qwirkle_create(text, jsonb) to anon, authenticated;
grant execute on function public.qwirkle_save(text, int, jsonb) to anon, authenticated;

-- Live updates: every phone in a game gets each change pushed through Supabase Realtime.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'qwirkle_games'
  ) then
    alter publication supabase_realtime add table public.qwirkle_games;
  end if;
end;
$$;
