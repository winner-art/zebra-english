-- Zebra English - MIGRATION: from code-based to per-user progress
-- Run this ONCE in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- It upgrades the old sync-code tables/functions to the account-based version.

-- 1) Drop the old code-based functions first (they reference the old table).
drop function if exists public.zebra_get_progress(text);
drop function if exists public.zebra_save_progress(text, jsonb);

-- 2) Remove the old table. Old sync-code progress is discarded (manual backup
--    codes in the app remain as a separate fallback).
drop table if exists public.zebra_progress;

-- 3) Recreate as per-user, linked to Supabase Auth.
create table public.zebra_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.zebra_progress enable row level security;
revoke all on table public.zebra_progress from anon, authenticated;

-- 4) Read current user's progress.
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
  if v_uid is null then return null; end if;
  select state, extract(epoch from updated_at)::bigint
    into v_state, v_ts
    from public.zebra_progress
   where user_id = v_uid;
  if v_state is null then return null; end if;
  return jsonb_build_object('state', v_state, 'updated_at', v_ts);
end;
$$;

-- 5) Save current user's progress.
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
    set state = excluded.state, updated_at = now()
  returning extract(epoch from updated_at)::bigint into v_ts;
  return jsonb_build_object('ok', true, 'updated_at', v_ts);
end;
$$;

-- 6) Privileges: only signed-in users.
revoke all on function public.zebra_get_progress() from public, anon, authenticated;
revoke all on function public.zebra_save_progress(jsonb) from public, anon, authenticated;
grant execute on function public.zebra_get_progress() to authenticated;
grant execute on function public.zebra_save_progress(jsonb) to authenticated;

-- Done. Account-based progress sync is now active.
