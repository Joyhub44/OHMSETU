-- Security hardening from the Supabase advisors run on the first live project.
-- 1. Helper functions that run as SECURITY DEFINER move out of the API-exposed `public`
--    schema into `private`, so they can't be called through /rest/v1/rpc.
--    Policies and the signup trigger reference functions by OID, so they keep working.
-- 2. The leaderboard view becomes SECURITY INVOKER and reads through a definer function
--    in `private` that exposes only game_id, display_name, best score and difficulty.
-- 3. touch_updated_at gets a fixed search_path.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

alter function public.has_role(public.app_role) set schema private;
create or replace function private.has_role(r public.app_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = r);
$$;
revoke all on function private.has_role(public.app_role) from public;
grant execute on function private.has_role(public.app_role) to anon, authenticated;

alter function public.handle_new_user() set schema private;
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(new.raw_user_meta_data ->> 'display_name', 40), ''), 'Maker'));
  insert into public.user_roles (user_id, role) values (new.id, 'learner');
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

alter function public.touch_updated_at() set search_path = '';

create or replace function private.game_leaderboard_rows()
returns table (game_id text, display_name text, best_score int, difficulty text)
language sql stable security definer set search_path = '' as $$
  select gs.game_id,
         p.display_name,
         max(gs.score) as best_score,
         (array_agg(gs.difficulty order by gs.score desc))[1] as difficulty
  from public.game_sessions gs
  join public.profiles p on p.id = gs.user_id
  group by gs.game_id, gs.user_id, p.display_name;
$$;
revoke all on function private.game_leaderboard_rows() from public;
grant execute on function private.game_leaderboard_rows() to anon, authenticated;

drop view public.game_leaderboard;
create view public.game_leaderboard with (security_invoker = true) as
  select * from private.game_leaderboard_rows();
grant select on public.game_leaderboard to anon, authenticated;
