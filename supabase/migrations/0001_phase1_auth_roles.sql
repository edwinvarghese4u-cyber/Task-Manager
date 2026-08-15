-- Phase 1: Auth, roles, users, category -> manager mapping
-- Region: run this project in ap-south-1 (Mumbai) when creating the Supabase project.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('partner', 'manager', 'employee', 'intern', 'hr');

create type public.project_category as enum (
  'accounting',
  'audit',
  'consulting',
  'gst',
  'tds',
  'itr'
);

-- ---------------------------------------------------------------------------
-- profiles
--   One row per auth.users row. employee_code is the human-facing login
--   handle (e.g. "EMP-001", "INT-003"); it maps to a synthetic email
--   (see README > Auth notes) since Supabase Auth requires an email address.
--   `active = false` on deactivation preserves history instead of deleting.
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  employee_code text not null unique,
  full_name text not null,
  role public.user_role not null,
  active boolean not null default true,
  telegram_chat_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per staff member (partner/manager/employee/intern/hr), including interns as individual accounts.';
comment on column public.profiles.employee_code is 'Human-facing login handle, e.g. EMP-001, INT-003, PTR-01.';

create index profiles_role_idx on public.profiles (role);
create index profiles_active_idx on public.profiles (active);

-- keep updated_at current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- category_manager
--   Maps each of the 6 work categories to a primary manager and a backup
--   manager (used when the primary is on leave). One row per category.
-- ---------------------------------------------------------------------------

create table public.category_manager (
  category public.project_category primary key,
  primary_manager_id uuid not null references public.profiles (id),
  backup_manager_id uuid not null references public.profiles (id),
  updated_at timestamptz not null default now(),
  constraint category_manager_distinct check (primary_manager_id <> backup_manager_id)
);

create trigger category_manager_set_updated_at
  before update on public.category_manager
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helper: current user's role, used inside RLS policies without recursion.
-- security definer + stable so it's cheap and doesn't re-trigger RLS on profiles.
-- ---------------------------------------------------------------------------

create or replace function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin_role()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_role() in ('partner', 'manager', 'hr');
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.category_manager enable row level security;

-- Everyone can read their own profile; partners/managers/hr can read all
-- (they need the full roster for allocation, the 9:30 screen, and HR views).
create policy profiles_select_self_or_admin on public.profiles
  for select
  using (id = auth.uid() or public.is_admin_role());

-- Only HR/partners can create or edit staff records (onboarding, deactivation).
create policy profiles_write_hr_or_partner on public.profiles
  for all
  using (public.current_role() in ('hr', 'partner'))
  with check (public.current_role() in ('hr', 'partner'));

-- Category -> manager map is visible to everyone (needed to route review),
-- editable only by partners/hr (admin-level config per the requirements).
create policy category_manager_select_all on public.category_manager
  for select
  using (true);

create policy category_manager_write_admin on public.category_manager
  for all
  using (public.current_role() in ('hr', 'partner'))
  with check (public.current_role() in ('hr', 'partner'));

-- ---------------------------------------------------------------------------
-- Login by employee code
--   Supabase Auth requires an email; staff sign in with their employee code
--   (e.g. "EMP-001") or their real email, either works. Onboarding (Phase 7)
--   creates the auth user with a synthetic email "<code>@onepoint.internal"
--   when the person has no real email on file. This function resolves
--   whatever the person typed to the real auth email, callable pre-auth.
-- ---------------------------------------------------------------------------

create or replace function public.resolve_login_email(identifier text)
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select u.email
  from auth.users u
  join public.profiles p on p.id = u.id
  where p.active
    and (lower(p.employee_code) = lower(identifier) or lower(u.email) = lower(identifier))
  limit 1;
$$;

grant execute on function public.resolve_login_email(text) to anon, authenticated;
