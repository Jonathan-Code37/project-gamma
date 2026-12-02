-- =====================================================================
-- Project Gamma: Supabase schema
--
-- Run once: Supabase Dashboard -> SQL Editor -> New query -> paste all -> Run.
-- Safe to re-run: every object uses "if not exists" / "or replace" / "drop ... if exists".
--
-- Security model (read before changing anything):
--   * The browser only holds the public anon/publishable key. Row Level Security
--     is the real boundary, not anything in the JavaScript.
--   * Signed-in users can only SELECT their own rows. They never INSERT/UPDATE/DELETE
--     tables directly: every write goes through the SECURITY DEFINER functions
--     below, and those always act on auth.uid() only.
--   * anon (signed-out visitors) can reach nothing.
--   * Sign-up is closed: a trigger rejects every email that is not listed in
--     public.allowed_emails. Add friends there (see the bottom of this file).
--   * The allowlist is checked on every read and write too, not only at sign-up:
--     deleting an email from public.allowed_emails cuts that account off at once,
--     even a session that is already open. Emails cannot be changed, so a removed
--     user cannot switch to another address on the list.
--   * Every table that gets RLS also gets an explicit grant/revoke. RLS without a
--     grant yields "permission denied"; a grant without RLS yields a leak.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------

-- One row per user, created automatically by the on_auth_user_created trigger.
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null check (char_length(display_name) between 1 and 40),
  plan_start   date not null default ((now() at time zone 'Asia/Jerusalem')::date),
  created_at   timestamptz not null default now()
);

-- Who may sign up. No API access at all: edit it only from the SQL Editor.
create table if not exists public.allowed_emails (
  email    text primary key check (email = lower(email) and position('@' in email) > 1),
  note     text,
  added_at timestamptz not null default now()
);

-- A row exists once a chapter is started; "not started" = no row.
create table if not exists public.chapter_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  chapter_id   text not null check (chapter_id ~ '^[a-z]{2,8}-[0-9]{2}$'),
  status       text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  started_at   timestamptz not null default now(),
  completed_at timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (user_id, chapter_id),
  check ((status = 'completed') = (completed_at is not null))
);

-- Question ids look like "net-03.q01"; the chapter id is derived, never sent.
create table if not exists public.question_progress (
  user_id         uuid not null references auth.users (id) on delete cascade,
  question_id     text not null check (question_id ~ '^[a-z]{2,8}-[0-9]{2}\.q[0-9]{2,3}$'),
  chapter_id      text generated always as (split_part(question_id, '.', 1)) stored,
  attempts        integer not null default 0 check (attempts >= 0),
  correct_count   integer not null default 0 check (correct_count >= 0),
  wrong_count     integer not null default 0 check (wrong_count >= 0),
  last_result     text check (last_result in ('correct', 'wrong')),
  first_solved_at timestamptz,
  flagged         boolean not null default false,
  updated_at      timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- Append-only log. Feeds the streak, the heatmap and the dashboard's terminal log.
create table if not exists public.activity_events (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  at      timestamptz not null default now(),
  kind    text not null check (kind in (
            'answer_correct', 'answer_wrong', 'flag', 'unflag',
            'chapter_start', 'chapter_complete', 'chapter_reopen', 'chapter_reset')),
  ref     text not null check (char_length(ref) between 1 and 32)
);
create index if not exists activity_events_user_at on public.activity_events (user_id, at desc);

-- Learning activity per Israeli calendar day. security_invoker makes the view
-- obey the RLS of activity_events, so each user only ever sees their own days.
create or replace view public.activity_days
with (security_invoker = true) as
select
  e.user_id,
  (e.at at time zone 'Asia/Jerusalem')::date          as day,
  count(*) filter (where e.kind = 'answer_correct')   as correct,
  count(*) filter (where e.kind = 'answer_wrong')     as wrong,
  count(*) filter (where e.kind = 'chapter_complete') as chapters_completed
from public.activity_events e
where e.kind in ('answer_correct', 'answer_wrong', 'chapter_complete')
group by e.user_id, (e.at at time zone 'Asia/Jerusalem')::date;


-- ---------------------------------------------------------------------
-- 1b. Private schema + "is this account still on the allowlist?"
--     The "private" schema is not exposed by the Data API.
-- ---------------------------------------------------------------------

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
-- The read policies below call private.is_allowed() as the signed-in user, so
-- that role needs USAGE on the schema and EXECUTE on that one function. Every
-- other private function stays revoked, and new ones start revoked (see the
-- "alter default privileges" lines in section 2).
grant usage on schema private to authenticated;

-- True when the caller's current email is in public.allowed_emails. SECURITY
-- DEFINER because the caller may read neither auth.users nor the allowlist.
-- It only ever answers about the caller (auth.uid()), never about anyone else.
create or replace function private.is_allowed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    join public.allowed_emails a on a.email = lower(u.email)
    where u.id = (select auth.uid())
  );
$$;
revoke execute on function private.is_allowed() from public, anon;
grant  execute on function private.is_allowed() to authenticated;

-- Used by the write functions in section 3 (which run as the owner).
create or replace function private.require_allowed()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_allowed() then
    raise exception 'account removed: email is no longer on the allowlist' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function private.require_allowed() from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 2. Row Level Security + grants (read-own only)
-- ---------------------------------------------------------------------

alter table public.profiles          enable row level security;
alter table public.allowed_emails    enable row level security;
alter table public.chapter_progress  enable row level security;
alter table public.question_progress enable row level security;
alter table public.activity_events   enable row level security;

revoke all on public.profiles, public.allowed_emails, public.chapter_progress,
              public.question_progress, public.activity_events, public.activity_days
  from anon, authenticated;

grant select on public.profiles, public.chapter_progress, public.question_progress,
                public.activity_events, public.activity_days
  to authenticated;

-- "(select ...)" makes Postgres run each check once per query, not once per row.
-- A removed account (email no longer on the allowlist) sees zero rows everywhere.
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) and (select private.is_allowed()));

drop policy if exists "read own chapter progress" on public.chapter_progress;
create policy "read own chapter progress" on public.chapter_progress
  for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_allowed()));

drop policy if exists "read own question progress" on public.question_progress;
create policy "read own question progress" on public.question_progress
  for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_allowed()));

drop policy if exists "read own activity" on public.activity_events;
create policy "read own activity" on public.activity_events
  for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_allowed()));

-- allowed_emails: RLS on, zero policies, zero grants = deny all through the API.

-- Future objects start locked. Postgres grants EXECUTE on every new function to
-- PUBLIC, and Supabase adds default grants to anon/authenticated in "public", so a
-- function or table added later would be reachable from the browser before anyone
-- wrote a revoke for it. These apply to objects created by the role running this
-- file (postgres in the SQL Editor); existing objects keep their explicit grants.
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;


-- ---------------------------------------------------------------------
-- 2b. More private helpers (the schema itself is created in section 1b).
-- ---------------------------------------------------------------------

-- Spam guard: at most 1500 logged actions per user in any 24 hours. A real study
-- day is far below that; this only stops a script (or a stolen session) from
-- filling the free 500 MB database. Counting stops at the limit (index scan).
create or replace function private.enforce_daily_quota(p_uid uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from (
        select 1 from public.activity_events e
        where e.user_id = p_uid and e.at > now() - interval '24 hours'
        limit 1500) recent) >= 1500 then
    raise exception 'daily action limit reached' using errcode = '54000';
  end if;
end;
$$;
revoke execute on function private.enforce_daily_quota(uuid) from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 3. Write functions (the only way the app changes data)
--    SECURITY DEFINER + empty search_path + auth.uid() on every row.
-- ---------------------------------------------------------------------

create or replace function public.record_answer(p_question_id text, p_correct boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_row     public.question_progress;
  v_chapter text;
  v_new     integer;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  if p_question_id is null
     or p_question_id !~ '^[a-z]{2,8}-[0-9]{2}\.q[0-9]{2,3}$'
     or p_correct is null then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  perform private.enforce_daily_quota(v_uid);

  insert into public.question_progress as qp
    (user_id, question_id, attempts, correct_count, wrong_count,
     last_result, first_solved_at, updated_at)
  values
    (v_uid, p_question_id, 1,
     case when p_correct then 1 else 0 end,
     case when p_correct then 0 else 1 end,
     case when p_correct then 'correct' else 'wrong' end,
     case when p_correct then now() end,
     now())
  on conflict (user_id, question_id) do update set
    attempts        = qp.attempts + 1,
    correct_count   = qp.correct_count + (case when p_correct then 1 else 0 end),
    wrong_count     = qp.wrong_count   + (case when p_correct then 0 else 1 end),
    last_result     = excluded.last_result,
    first_solved_at = coalesce(qp.first_solved_at, excluded.first_solved_at),
    updated_at      = now()
  returning * into v_row;

  insert into public.activity_events (user_id, kind, ref)
  values (v_uid, case when p_correct then 'answer_correct' else 'answer_wrong' end, p_question_id);

  -- Answering a question starts its chapter (only the first time).
  v_chapter := split_part(p_question_id, '.', 1);
  insert into public.chapter_progress (user_id, chapter_id)
  values (v_uid, v_chapter)
  on conflict (user_id, chapter_id) do nothing;
  get diagnostics v_new = row_count;
  if v_new > 0 then
    insert into public.activity_events (user_id, kind, ref) values (v_uid, 'chapter_start', v_chapter);
  end if;

  return to_jsonb(v_row);
end;
$$;


create or replace function public.set_flag(p_question_id text, p_flagged boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.question_progress;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  if p_question_id is null
     or p_question_id !~ '^[a-z]{2,8}-[0-9]{2}\.q[0-9]{2,3}$'
     or p_flagged is null then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  perform private.enforce_daily_quota(v_uid);

  insert into public.question_progress as qp (user_id, question_id, flagged, updated_at)
  values (v_uid, p_question_id, p_flagged, now())
  on conflict (user_id, question_id) do update set
    flagged    = excluded.flagged,
    updated_at = now()
  returning * into v_row;

  insert into public.activity_events (user_id, kind, ref)
  values (v_uid, case when p_flagged then 'flag' else 'unflag' end, p_question_id);

  return to_jsonb(v_row);
end;
$$;


-- p_status: 'not_started' (deletes the row) | 'in_progress' | 'completed'
create or replace function public.set_chapter_status(p_chapter_id text, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_row  public.chapter_progress;
  v_prev text;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  if p_chapter_id is null
     or p_chapter_id !~ '^[a-z]{2,8}-[0-9]{2}$'
     or p_status is null
     or p_status not in ('not_started', 'in_progress', 'completed') then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  perform private.enforce_daily_quota(v_uid);

  select cp.status into v_prev
  from public.chapter_progress cp
  where cp.user_id = v_uid and cp.chapter_id = p_chapter_id;

  if p_status = 'not_started' then
    delete from public.chapter_progress
    where user_id = v_uid and chapter_id = p_chapter_id;
    if v_prev is not null then
      insert into public.activity_events (user_id, kind, ref) values (v_uid, 'chapter_reset', p_chapter_id);
    end if;
    return jsonb_build_object('chapter_id', p_chapter_id, 'status', 'not_started');
  end if;

  insert into public.chapter_progress as cp (user_id, chapter_id, status, completed_at, updated_at)
  values (v_uid, p_chapter_id, p_status,
          case when p_status = 'completed' then now() end, now())
  on conflict (user_id, chapter_id) do update set
    status       = excluded.status,
    completed_at = case when excluded.status = 'completed'
                        then coalesce(cp.completed_at, now()) end,
    updated_at   = now()
  returning * into v_row;

  if v_prev is distinct from p_status then
    insert into public.activity_events (user_id, kind, ref)
    values (v_uid,
            case
              when p_status = 'completed' then 'chapter_complete'
              when v_prev is null         then 'chapter_start'
              else                             'chapter_reopen'
            end,
            p_chapter_id);
  end if;

  return to_jsonb(v_row);
end;
$$;


create or replace function public.update_profile(p_username text, p_display_name text, p_plan_start date)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_row      public.profiles;
  v_username text := lower(trim(p_username));
  v_display  text := trim(p_display_name);
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  if v_username is null or v_username !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'invalid username' using errcode = '22023';
  end if;
  if v_display is null or char_length(v_display) not between 1 and 40 then
    raise exception 'invalid display name' using errcode = '22023';
  end if;
  if p_plan_start is null
     or p_plan_start < date '2020-01-01'
     or p_plan_start > (now() at time zone 'Asia/Jerusalem')::date + 366 then
    raise exception 'invalid plan start' using errcode = '22023';
  end if;

  begin
    update public.profiles
    set username = v_username, display_name = v_display, plan_start = p_plan_start
    where id = v_uid
    returning * into v_row;
  exception when unique_violation then
    raise exception 'username taken' using errcode = '23505';
  end;

  if v_row.id is null then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;
  return to_jsonb(v_row);
end;
$$;


create or replace function public.reset_my_progress()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  delete from public.question_progress where user_id = v_uid;
  delete from public.chapter_progress  where user_id = v_uid;
  delete from public.activity_events   where user_id = v_uid;
end;
$$;


revoke execute on function public.record_answer(text, boolean)     from public, anon;
revoke execute on function public.set_flag(text, boolean)          from public, anon;
revoke execute on function public.set_chapter_status(text, text)   from public, anon;
revoke execute on function public.update_profile(text, text, date) from public, anon;
revoke execute on function public.reset_my_progress()              from public, anon;

grant execute on function public.record_answer(text, boolean)     to authenticated;
grant execute on function public.set_flag(text, boolean)          to authenticated;
grant execute on function public.set_chapter_status(text, text)   to authenticated;
grant execute on function public.update_profile(text, text, date) to authenticated;
grant execute on function public.reset_my_progress()              to authenticated;


-- ---------------------------------------------------------------------
-- 4. Auth triggers: closed sign-up + automatic profile
-- ---------------------------------------------------------------------

-- Rejects any sign-up whose email is not in public.allowed_emails.
-- The browser gets a 500 with this message (older Auth versions: "Database
-- error saving new user"); js/data/errors.js turns both into the Hebrew
-- "this email is not on the allowed list".
create or replace function public.enforce_signup_allowlist()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null
     or not exists (select 1 from public.allowed_emails a where a.email = lower(new.email)) then
    raise exception 'signup blocked: email is not on the allowlist' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_signup_allowlist on auth.users;
create trigger enforce_signup_allowlist
  before insert on auth.users
  for each row execute function public.enforce_signup_allowlist();

-- Creates the profile. An invalid or taken username never fails the sign-up
-- (that would show the same generic error as a blocked email); it falls back
-- to "user_xxxxxxxx" and the user renames it in Settings.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  v_display  text := trim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
begin
  if v_username !~ '^[a-z0-9_]{3,20}$'
     or exists (select 1 from public.profiles p where p.username = v_username) then
    v_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  if char_length(v_display) not between 1 and 40 then
    v_display := v_username;
  end if;
  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Emails are what the allowlist checks, so they cannot change. Otherwise a
-- removed user could switch to an address that is on the list but has not
-- signed up yet. The site has no "change email" screen anyway. To fix a wrong
-- email: delete the user in Authentication -> Users and sign up again.
create or replace function public.block_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    raise exception 'email changes are disabled' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists block_email_change on auth.users;
create trigger block_email_change
  before update of email on auth.users
  for each row execute function public.block_email_change();

revoke execute on function public.enforce_signup_allowlist() from public, anon, authenticated;
revoke execute on function public.handle_new_user()          from public, anon, authenticated;
revoke execute on function public.block_email_change()       from public, anon, authenticated;
grant  execute on function public.enforce_signup_allowlist() to supabase_auth_admin;
grant  execute on function public.handle_new_user()          to supabase_auth_admin;
grant  execute on function public.block_email_change()       to supabase_auth_admin;

-- Backfill: users that existed before this schema get a profile too.
insert into public.profiles (id, username, display_name)
select u.id,
       'user_' || substr(replace(u.id::text, '-', ''), 1, 8),
       'user_' || substr(replace(u.id::text, '-', ''), 1, 8)
from auth.users u
on conflict (id) do nothing;


-- ---------------------------------------------------------------------
-- 5. Who may sign up: edit, then run only these lines
-- ---------------------------------------------------------------------
-- Emails are stored lowercase. Never commit real emails to this file: the repo is public.
--
-- insert into public.allowed_emails (email, note) values
--   ('you@example.com',    'owner'),
--   ('friend@example.com', 'friend')
-- on conflict (email) do nothing;
--
-- Remove someone. Takes effect at once, also for a session that is open right now:
-- they see no data and every save fails. Their rows stay in the database (hidden),
-- so adding the email back restores everything. To erase the account and its data
-- for good, also delete the user in Authentication -> Users.
-- delete from public.allowed_emails where email = 'friend@example.com';


-- ---------------------------------------------------------------------
-- 6. Sanity checks (optional, run after)
-- ---------------------------------------------------------------------
-- Every table must show rowsecurity = true:
--   select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
-- anon must have no table privileges at all (expect zero rows):
--   select table_name, privilege_type from information_schema.role_table_grants
--   where grantee = 'anon' and table_schema = 'public';
