-- Explicit privilege grants for Phase 1 tables/functions.
--
-- Supabase projects normally grant anon/authenticated/service_role base
-- privileges on new public-schema objects automatically. On this project
-- that didn't happen (PostgREST listed the tables in its schema but every
-- request came back "permission denied", 42501, for both anon and
-- service_role) — so we grant explicitly instead of relying on it.
-- RLS policies from 0001 still govern which *rows* each role actually sees.

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on public.profiles to authenticated, service_role;
grant select on public.profiles to anon;

grant select, insert, update, delete on public.category_manager to authenticated, service_role;
grant select on public.category_manager to anon;

grant execute on function public.resolve_login_email(text) to anon, authenticated, service_role;
grant execute on function public.current_role() to authenticated, service_role;
grant execute on function public.is_admin_role() to authenticated, service_role;
