-- Zebra English - per-user cloud progress on Supabase
-- Run once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to re-run (idempotent).

-- 1) One progress row per registered user, linked to Supabase Auth.
create table if not exists public.zebra_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2) Enable RLS, and do NOT grant direct table access to anon/authenticated.
--    Progress is reachable only through the two functions below, which
--    always use auth.uid() - a user can never read or write another user's row.
alter table public.zebra_progress enable row level security;
revoke all on table public.zebra_progress from anon, authenticated;

-- 3) Read the current user's progress. Returns null when none saved yet.
create or replace function public.zebra_get_progress()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_state jsonb;
  v_ts bigint;
begin
  if v_uid is null then
    return null;
  end if;

  select state, extract(epoch from updated_at)::bigint
    into v_state, v_ts
    from public.zebra_progress
   where user_id = v_uid;

  if v_state is null then
    return null;
  end if;

  return jsonb_build_object('state', v_state, 'updated_at', v_ts);
end;
$$;

-- 4) Save the current user's progress (insert or update by user_id).
create or replace function public.zebra_save_progress(p_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_ts bigint;
begin
  if v_uid is null or p_state is null or jsonb_typeof(p_state) <> 'object' then
    return jsonb_build_object('ok', false);
  end if;

  insert into public.zebra_progress (user_id, state, updated_at)
  values (v_uid, p_state, now())
  on conflict (user_id) do update
    set state = excluded.state,
        updated_at = now()
  returning extract(epoch from updated_at)::bigint into v_ts;

  return jsonb_build_object('ok', true, 'updated_at', v_ts);
end;
$$;

-- 5) Privileges: only signed-in users may call the two functions.
revoke all on function public.zebra_get_progress() from public, anon, authenticated;
revoke all on function public.zebra_save_progress(jsonb) from public, anon, authenticated;
grant execute on function public.zebra_get_progress() to authenticated;
grant execute on function public.zebra_save_progress(jsonb) to authenticated;

-- Done. Get Project URL and anon key from Dashboard -> Project Settings -> API.
-- Enable Email provider under Authentication -> Providers -> Email.
