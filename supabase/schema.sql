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
--   * Admins (private.admins, set only from the SQL Editor) get a panel in the
--     site: list users, remove/restore/invite emails, pick each email's courses.
--     Checked on the server.
--   * Courses (allowed_emails.courses): 'gamma' and/or 'dapar'. They decide what
--     the site shows, nothing more: course content is public in the repo, and
--     progress rows stay private per user (RLS) whatever the courses are.
--   * "לא הבנתי" reports (public.unclear_reports) are the one thing a user sends
--     to the admin: the admin panel lists them with the sender's name.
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

-- Who may sign up. No API access at all: edit it only from the SQL Editor
-- (or through the admin functions in section 3b).
create table if not exists public.allowed_emails (
  email    text primary key check (email = lower(email) and position('@' in email) > 1),
  note     text,
  added_at timestamptz not null default now()
);

-- Which courses this email sees: 'gamma' (networks + assembly) and/or 'dapar'
-- (the dapar trainer). Rows that existed before this column get {gamma}, which
-- is exactly what every account saw until then. This only decides what the site
-- shows: the course content itself is public in the repo either way.
-- Adding a course id later: update this check, private.clean_courses() and js/apps.js.
alter table public.allowed_emails add column if not exists courses text[] not null default '{gamma}';
alter table public.allowed_emails drop constraint if exists allowed_emails_courses_check;
alter table public.allowed_emails add constraint allowed_emails_courses_check
  check (cardinality(courses) between 1 and 2
         and courses <@ array['gamma', 'dapar']::text[]
         and array_position(courses, null) is null);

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

-- The dapar trainer: one row per answer (every try, in both modes). Kept apart from
-- question_progress and activity_events: it needs the mode and the time of each
-- answer, and dapar practice must not feed Gamma's streak and heatmap.
--   choice  = the picked option, as its index in the content file (0-4).
--             NULL = no answer: the simulation clock ran out (always counted wrong).
--   attempt = which try on this question in learn mode (1 = first); always 1 in sim.
--   set_id  = one simulation run (15 questions); NULL in learn mode.
create table if not exists public.dapar_answers (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  question_id text not null check (question_id ~ '^dapar-[0-9]{2}\.q[0-9]{2,3}$'),
  mode        text not null check (mode in ('learn', 'sim')),
  choice      smallint check (choice between 0 and 9),
  correct     boolean not null,
  ms          integer not null check (ms between 0 and 600000),
  attempt     smallint not null check (attempt between 1 and 10),
  set_id      uuid,
  at          timestamptz not null default now(),
  check ((mode = 'sim') = (set_id is not null)),
  check (choice is not null or not correct)
);
create index if not exists dapar_answers_user_at on public.dapar_answers (user_id, at desc);

-- "לא הבנתי": a user tells the admin that a question or an explanation was unclear,
-- with an optional note. One open report per user and ref: sending again updates
-- its note. The admin marks it handled (resolved_at); a later report on the same
-- ref opens a new row. ref = a question id ("net-03.q02", "dapar-01.q05") or a
-- named part of a chapter ("dapar-01.lesson-types").
create table if not exists public.unclear_reports (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  ref         text not null check (ref ~ '^[a-z]{2,8}-[0-9]{2}(\.[a-z0-9-]{1,24})?$'),
  note        text not null default '' check (char_length(note) <= 500),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  resolved_at timestamptz
);
create unique index if not exists unclear_reports_one_open on public.unclear_reports (user_id, ref)
  where resolved_at is null;
create index if not exists unclear_reports_user_created on public.unclear_reports (user_id, created_at desc);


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
alter table public.dapar_answers     enable row level security;
alter table public.unclear_reports   enable row level security;

revoke all on public.profiles, public.allowed_emails, public.chapter_progress,
              public.question_progress, public.activity_events, public.activity_days,
              public.dapar_answers, public.unclear_reports
  from anon, authenticated;

grant select on public.profiles, public.chapter_progress, public.question_progress,
                public.activity_events, public.activity_days,
                public.dapar_answers, public.unclear_reports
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

drop policy if exists "read own dapar answers" on public.dapar_answers;
create policy "read own dapar answers" on public.dapar_answers
  for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_allowed()));

-- A user sees their own reports (the site marks what they already sent).
-- Only the admin functions in section 3b see everyone's.
drop policy if exists "read own unclear reports" on public.unclear_reports;
create policy "read own unclear reports" on public.unclear_reports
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

-- The same guard for the dapar trainer, counted on its own table.
create or replace function private.enforce_dapar_quota(p_uid uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from (
        select 1 from public.dapar_answers d
        where d.user_id = p_uid and d.at > now() - interval '24 hours'
        limit 1500) recent) >= 1500 then
    raise exception 'daily action limit reached' using errcode = '54000';
  end if;
end;
$$;
revoke execute on function private.enforce_dapar_quota(uuid) from public, anon, authenticated;

-- Display names: strip characters you can't see (control, zero-width, bidi
-- overrides like U+202E that print text backwards, Hangul/Braille blanks),
-- turn odd spaces into a plain one, collapse runs, trim. Callers reject the
-- result if it comes back empty, so nobody can be "blank" in the admin panel.
create or replace function private.clean_display_name(p text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p, ''),
    '[[:cntrl:]\u0080-\u009F\u00AD\u034F\u115F\u1160\u17B4\u17B5\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFE00-\uFE0F\uFEFF\uFFA0]', '', 'g'),
    '[\u00A0\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]', ' ', 'g'),
    ' {2,}', ' ', 'g'));
$$;
revoke execute on function private.clean_display_name(text) from public, anon, authenticated;

-- Course lists: drop NULLs and duplicates, sort. Returns NULL when anything
-- is not a known course id or nothing is left, so callers reject it.
create or replace function private.clean_courses(p text[])
returns text[]
language sql
immutable
set search_path = ''
as $$
  select case
    when p is null or exists (select 1 from unnest(p) c where c is not null and c not in ('gamma', 'dapar'))
      then null
    else (select array_agg(distinct c order by c) from unnest(p) c where c is not null)
  end;
$$;
revoke execute on function private.clean_courses(text[]) from public, anon, authenticated;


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
  v_display  text := private.clean_display_name(p_display_name);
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
  -- Gamma only (the button lives in Gamma's settings): dapar answers and
  -- "לא הבנתי" reports stay.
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
-- 3a. Which courses the caller sees
--     The site reads this once after sign-in and shows only these courses.
--     Answers only about the caller. A removed account gets an empty list.
-- ---------------------------------------------------------------------

create or replace function public.my_courses()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select a.courses
    from auth.users u
    join public.allowed_emails a on a.email = lower(u.email)
    where u.id = (select auth.uid())
  ), '{}'::text[]);
$$;
revoke execute on function public.my_courses() from public, anon;
grant  execute on function public.my_courses() to authenticated;


-- ---------------------------------------------------------------------
-- 3b. Admin panel (#/admin in the site)
--     Who is an admin lives in private.admins, which the API cannot reach:
--     it is filled only from the SQL Editor (see section 5). Every admin
--     function checks it on the server, so finding the page is worthless.
--     An admin can see the users (with counts, not answers), edit the allowlist
--     and read the "לא הבנתי" reports, which users send to him on purpose.
--     Nothing more: no access to anyone's answers, no deleting accounts or data.
-- ---------------------------------------------------------------------

create table if not exists private.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- Who changed the allowlist from the panel, and when. Also remembers the note of
-- a removed email so restoring it brings the note back.
create table if not exists private.admin_log (
  id       bigint generated always as identity primary key,
  at       timestamptz not null default now(),
  admin_id uuid references auth.users (id) on delete set null,
  action   text not null check (action in ('add', 'remove', 'restore')),
  email    text not null,
  note     text
);

-- 'courses' = the course list of an allowed email was changed. The courses
-- column keeps the list on every log line, so restoring a removed email
-- brings its courses back too.
alter table private.admin_log add column if not exists courses text[];
alter table private.admin_log drop constraint if exists admin_log_action_check;
alter table private.admin_log add constraint admin_log_action_check
  check (action in ('add', 'remove', 'restore', 'courses'));

alter table private.admins    enable row level security;
alter table private.admin_log enable row level security;
revoke all on private.admins, private.admin_log from public, anon, authenticated;

-- The caller is an admin AND still on the allowlist.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.admins a where a.user_id = (select auth.uid()))
         and private.is_allowed();
$$;
revoke execute on function private.is_admin() from public, anon, authenticated;

create or replace function private.require_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not private.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function private.require_admin() from public, anon, authenticated;

-- Lets the site decide whether to show the panel. Answers only about the caller.
create or replace function public.am_i_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin();
$$;

-- Everyone the panel knows about: every allowed email and every account, joined
-- by email. allowed + account = active, allowed only = invited (not signed up
-- yet), account only = removed.
create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_users jsonb;
  v_log   jsonb;
begin
  perform private.require_admin();

  with accounts as (
    select u.id, lower(u.email) as email, u.created_at, u.last_sign_in_at, p.username, p.display_name
    from auth.users u
    left join public.profiles p on p.id = u.id
    where u.email is not null
  ),
  emails as (
    select a.email from public.allowed_emails a
    union
    select acc.email from accounts acc
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'email',            e.email,
           'allowed',          a.email is not null,
           'note',             coalesce(a.note, (select l.note from private.admin_log l
                                                 where l.email = e.email and l.note is not null
                                                 order by l.at desc limit 1)),
           -- A removed email shows the courses it had, which a restore brings back.
           'courses',          coalesce(a.courses, (select l.courses from private.admin_log l
                                                    where l.email = e.email and l.courses is not null
                                                    order by l.at desc limit 1)),
           'added_at',         a.added_at,
           'user_id',          acc.id,
           'username',         acc.username,
           'display_name',     acc.display_name,
           'signed_up_at',     acc.created_at,
           'last_sign_in_at',  acc.last_sign_in_at,
           -- Activity = Gamma's log or a dapar answer, whichever is later / either day.
           'last_activity_at', greatest(
                                 (select max(ev.at) from public.activity_events ev where ev.user_id = acc.id),
                                 (select max(da.at) from public.dapar_answers da where da.user_id = acc.id)),
           'answers',          (select count(*) from public.activity_events ev
                                where ev.user_id = acc.id and ev.kind in ('answer_correct', 'answer_wrong')),
           'solved',           (select count(*) from public.question_progress q
                                where q.user_id = acc.id and q.last_result = 'correct'),
           'chapters_done',    (select count(*) from public.chapter_progress c
                                where c.user_id = acc.id and c.status = 'completed'),
           'active_days_7',    (select count(distinct d.day) from (
                                  select (ev.at at time zone 'Asia/Jerusalem')::date as day
                                  from public.activity_events ev
                                  where ev.user_id = acc.id and ev.at > now() - interval '7 days'
                                  union all
                                  select (da.at at time zone 'Asia/Jerusalem')::date
                                  from public.dapar_answers da
                                  where da.user_id = acc.id and da.at > now() - interval '7 days') d),
           -- The dapar trainer: answers given (every try, both modes) and how many were right.
           'dapar_answers',    (select count(*) from public.dapar_answers da where da.user_id = acc.id),
           'dapar_correct',    (select count(*) from public.dapar_answers da
                                where da.user_id = acc.id and da.correct),
           'open_reports',     (select count(*) from public.unclear_reports r
                                where r.user_id = acc.id and r.resolved_at is null),
           'is_admin',         exists (select 1 from private.admins ad where ad.user_id = acc.id),
           'is_me',            acc.id is not distinct from (select auth.uid())
         ) order by e.email), '[]'::jsonb)
  into v_users
  from emails e
  left join public.allowed_emails a on a.email = e.email
  left join accounts acc on acc.email = e.email;

  select coalesce(jsonb_agg(jsonb_build_object(
           'at', l.at, 'action', l.action, 'email', l.email, 'note', l.note, 'courses', l.courses
         ) order by l.at desc), '[]'::jsonb)
  into v_log
  from (select * from private.admin_log order by at desc limit 40) l;

  return jsonb_build_object('users', v_users, 'log', v_log, 'now', now());
end;
$$;

-- Adds an email to the allowlist (invite, or restore a removed account) or takes
-- it off (remove: instant, even for an open session). Admins cannot be removed
-- from here, so the owner can never lock himself out by a misclick.
-- p_courses (invite only): which courses the new email sees. Left out: a restore
-- brings back the courses it had, a new invite gets {gamma}.
-- The 3-argument version from before course access is dropped first: two
-- overloads that both fit a 3-argument call would make the API refuse to pick.
drop function if exists public.admin_set_access(text, boolean, text);

create or replace function public.admin_set_access(p_email text, p_allowed boolean, p_note text default null,
                                                   p_courses text[] default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email   text := lower(trim(p_email));
  v_note    text := nullif(trim(p_note), '');
  v_courses text[] := private.clean_courses(p_courses);
  v_had     boolean;
  v_action  text;
begin
  perform private.require_admin();
  if v_email is null
     or char_length(v_email) > 254
     or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
     or p_allowed is null
     or char_length(coalesce(v_note, '')) > 60
     or (p_courses is not null and v_courses is null) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;

  select exists (select 1 from public.allowed_emails a where a.email = v_email) into v_had;

  if p_allowed then
    if v_had then
      if v_note is not null then
        update public.allowed_emails set note = v_note where email = v_email;
      end if;
      return jsonb_build_object('email', v_email, 'allowed', true, 'changed', false);
    end if;
    v_action := case when exists (select 1 from auth.users u where lower(u.email) = v_email)
                     then 'restore' else 'add' end;
    v_note := coalesce(v_note, (select l.note from private.admin_log l
                                where l.email = v_email and l.note is not null
                                order by l.at desc limit 1));
    v_courses := coalesce(v_courses,
                          private.clean_courses((select l.courses from private.admin_log l
                                                 where l.email = v_email and l.courses is not null
                                                 order by l.at desc limit 1)),
                          '{gamma}');
    insert into public.allowed_emails (email, note, courses) values (v_email, v_note, v_courses);
  else
    if exists (select 1 from auth.users u join private.admins ad on ad.user_id = u.id
               where lower(u.email) = v_email) then
      raise exception 'cannot remove an admin' using errcode = '42501';
    end if;
    if not v_had then
      return jsonb_build_object('email', v_email, 'allowed', false, 'changed', false);
    end if;
    v_action := 'remove';
    delete from public.allowed_emails where email = v_email returning note, courses into v_note, v_courses;
  end if;

  insert into private.admin_log (admin_id, action, email, note, courses)
  values ((select auth.uid()), v_action, v_email, v_note, v_courses);
  return jsonb_build_object('email', v_email, 'allowed', p_allowed, 'changed', true, 'action', v_action,
                            'courses', v_courses);
end;
$$;

-- Changes which courses an allowed email sees (at least one: taking someone out
-- of the site is "remove" above). Takes effect at their next page load. Their
-- progress in a hidden course is kept, so ticking it again brings it all back.
create or replace function public.admin_set_courses(p_email text, p_courses text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email   text := lower(trim(p_email));
  v_courses text[] := private.clean_courses(p_courses);
  v_n       integer;
begin
  perform private.require_admin();
  if v_email is null
     or char_length(v_email) > 254
     or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
     or v_courses is null then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  if not exists (select 1 from public.allowed_emails a where a.email = v_email) then
    raise exception 'email is not on the allowlist' using errcode = 'P0002';
  end if;

  update public.allowed_emails set courses = v_courses
  where email = v_email and courses is distinct from v_courses;
  get diagnostics v_n = row_count;
  if v_n > 0 then
    insert into private.admin_log (admin_id, action, email, courses)
    values ((select auth.uid()), 'courses', v_email, v_courses);
  end if;
  return jsonb_build_object('email', v_email, 'courses', v_courses, 'changed', v_n > 0);
end;
$$;

-- The "לא הבנתי" reports (section 1), newest first: open ones, or all of them.
-- Users send these to the admin on purpose. user_id links a report to its row in
-- admin_overview; the names are there for a removed account the panel hides.
create or replace function public.admin_reports(p_include_resolved boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_reports jsonb;
begin
  perform private.require_admin();
  select coalesce(jsonb_agg(jsonb_build_object(
           'id',           r.id,
           'ref',          r.ref,
           'note',         r.note,
           'created_at',   r.created_at,
           'updated_at',   r.updated_at,
           'resolved_at',  r.resolved_at,
           'user_id',      r.user_id,
           'username',     p.username,
           'display_name', p.display_name
         ) order by r.created_at desc, r.id desc), '[]'::jsonb)
  into v_reports
  from (select * from public.unclear_reports x
        where coalesce(p_include_resolved, false) or x.resolved_at is null
        order by x.created_at desc, x.id desc
        limit 300) r
  left join public.profiles p on p.id = r.user_id;
  return v_reports;
end;
$$;

-- Marks reports handled (they leave the open list), or open again.
create or replace function public.admin_resolve_reports(p_ids bigint[], p_resolved boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  perform private.require_admin();
  if p_ids is null or cardinality(p_ids) not between 1 and 300 or p_resolved is null then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  update public.unclear_reports
  set resolved_at = case when p_resolved then coalesce(resolved_at, now()) end
  where id = any (p_ids);
  get diagnostics v_n = row_count;
  return jsonb_build_object('changed', v_n, 'resolved', p_resolved);
exception
  -- Opening a report again while that user has a newer open one on the same ref.
  when unique_violation then
    raise exception 'that user already has an open report on this' using errcode = '23505';
end;
$$;

revoke execute on function public.am_i_admin()                                  from public, anon;
revoke execute on function public.admin_overview()                              from public, anon;
revoke execute on function public.admin_set_access(text, boolean, text, text[]) from public, anon;
revoke execute on function public.admin_set_courses(text, text[])               from public, anon;
revoke execute on function public.admin_reports(boolean)                        from public, anon;
revoke execute on function public.admin_resolve_reports(bigint[], boolean)      from public, anon;
grant  execute on function public.am_i_admin()                                  to authenticated;
grant  execute on function public.admin_overview()                              to authenticated;
grant  execute on function public.admin_set_access(text, boolean, text, text[]) to authenticated;
grant  execute on function public.admin_set_courses(text, text[])               to authenticated;
grant  execute on function public.admin_reports(boolean)                        to authenticated;
grant  execute on function public.admin_resolve_reports(bigint[], boolean)      to authenticated;


-- ---------------------------------------------------------------------
-- 3c. The dapar trainer + the "לא הבנתי" button
--     Same rules as section 3: SECURITY DEFINER, empty search_path, and every
--     row belongs to auth.uid().
-- ---------------------------------------------------------------------

-- One answer in the dapar trainer. The answer key lives in the content files,
-- so the site says whether it was right (as in record_answer): a user can only
-- fool their own stats.
create or replace function public.record_dapar_answer(p_question_id text, p_mode text, p_choice integer,
                                                      p_correct boolean, p_ms integer, p_attempt integer,
                                                      p_set_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.dapar_answers;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  if p_question_id is null
     or p_question_id !~ '^dapar-[0-9]{2}\.q[0-9]{2,3}$'
     or p_mode is null or p_mode not in ('learn', 'sim')
     or p_correct is null
     or (p_choice is not null and p_choice not between 0 and 9)
     or (p_choice is null and p_correct)
     or p_ms is null or p_ms not between 0 and 600000
     or p_attempt is null or p_attempt not between 1 and 10
     or (p_mode = 'sim') <> (p_set_id is not null) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  perform private.enforce_dapar_quota(v_uid);

  insert into public.dapar_answers (user_id, question_id, mode, choice, correct, ms, attempt, set_id)
  values (v_uid, p_question_id, p_mode, p_choice, p_correct, p_ms, p_attempt, p_set_id)
  returning * into v_row;
  return to_jsonb(v_row) - 'user_id';
end;
$$;

-- "לא הבנתי": opens a report on p_ref, or updates the note of the caller's open
-- report on it. The note is cleaned like a display name (one line, nothing
-- invisible). At most 30 new reports per user in any 24 hours.
create or replace function public.report_unclear(p_ref text, p_note text default '')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_note text;
  v_row  public.unclear_reports;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.require_allowed();
  if p_ref is null
     or p_ref !~ '^[a-z]{2,8}-[0-9]{2}(\.[a-z0-9-]{1,24})?$'
     or char_length(coalesce(p_note, '')) > 2000 then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  -- Line breaks and tabs become spaces first, so two lines don't glue into one word.
  v_note := private.clean_display_name(regexp_replace(coalesce(p_note, ''), '[\r\n\t]+', ' ', 'g'));
  if char_length(v_note) > 500 then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;

  if not exists (select 1 from public.unclear_reports r
                 where r.user_id = v_uid and r.ref = p_ref and r.resolved_at is null)
     and (select count(*) from (
            select 1 from public.unclear_reports r
            where r.user_id = v_uid and r.created_at > now() - interval '24 hours'
            limit 30) recent) >= 30 then
    raise exception 'daily action limit reached' using errcode = '54000';
  end if;

  insert into public.unclear_reports as r (user_id, ref, note)
  values (v_uid, p_ref, v_note)
  on conflict (user_id, ref) where resolved_at is null
  do update set note = excluded.note, updated_at = now()
  returning * into v_row;
  return to_jsonb(v_row) - 'user_id';
end;
$$;

revoke execute on function public.record_dapar_answer(text, text, integer, boolean, integer, integer, uuid) from public, anon;
revoke execute on function public.report_unclear(text, text)                                                from public, anon;
grant  execute on function public.record_dapar_answer(text, text, integer, boolean, integer, integer, uuid) to authenticated;
grant  execute on function public.report_unclear(text, text)                                                to authenticated;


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
  v_display  text := private.clean_display_name(new.raw_user_meta_data ->> 'display_name');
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
-- Courses: a new email sees {gamma} unless you say otherwise. Only the dapar trainer,
-- or both (the admin panel has a checkbox for each):
-- insert into public.allowed_emails (email, note, courses) values ('friend2@example.com', 'dapar', '{dapar}');
-- update public.allowed_emails set courses = '{dapar,gamma}' where email = 'you@example.com';
--
-- Remove someone. Takes effect at once, also for a session that is open right now:
-- they see no data and every save fails. Their rows stay in the database (hidden),
-- so adding the email back restores everything. To erase the account and its data
-- for good, also delete the user in Authentication -> Users.
-- delete from public.allowed_emails where email = 'friend@example.com';
--
-- (Once you are an admin, the panel in the site does both of these for you.)
--
-- Make yourself the admin of the panel (#/admin). Sign up in the site first,
-- then run this once with YOUR email. Never commit it here.
-- insert into public.allowed_emails (email, note) values ('you@example.com', 'owner') on conflict (email) do nothing;
-- insert into private.admins (user_id)
--   select id from auth.users where lower(email) = 'you@example.com'
-- on conflict (user_id) do nothing;
--
-- Stop being an admin (the account itself stays):
-- delete from private.admins where user_id = (select id from auth.users where lower(email) = 'you@example.com');


-- ---------------------------------------------------------------------
-- 6. Sanity checks (optional, run after)
-- ---------------------------------------------------------------------
-- Every table must show rowsecurity = true:
--   select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
-- anon must have no table privileges at all (expect zero rows):
--   select table_name, privilege_type from information_schema.role_table_grants
--   where grantee = 'anon' and table_schema = 'public';
