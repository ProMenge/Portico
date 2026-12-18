-- Row Level Security. Every table is locked down; the browser only ever uses
-- the publishable key, so these policies are the real access control.

alter table public.profiles      enable row level security;
alter table public.requests      enable row level security;
alter table public.articles      enable row level security;
alter table public.ai_usage      enable row level security;  -- no policies: service role only
alter table public.stripe_events enable row level security;  -- no policies: service role only
alter table public.heartbeat     enable row level security;  -- no policies: service role only

-- ── Two-step verification gate ──────────────────────────────────────────
-- A user who has enrolled a TOTP factor must be at aal2 to touch their data
-- (Supabase's restrictive-policy pattern). auth.mfa_factors isn't readable by
-- the authenticated role, so the check runs in a security-definer helper.
create or replace function public.mfa_satisfied()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors f
         where f.user_id = (select auth.uid()) and f.status = 'verified'
      );
$$;
revoke all on function public.mfa_satisfied() from public, anon;
grant execute on function public.mfa_satisfied() to authenticated;

create policy "mfa: enrolled users need aal2" on public.profiles
  as restrictive for all to authenticated
  using ((select public.mfa_satisfied()))
  with check ((select public.mfa_satisfied()));

create policy "mfa: enrolled users need aal2" on public.requests
  as restrictive for all to authenticated
  using ((select public.mfa_satisfied()))
  with check ((select public.mfa_satisfied()));

-- ── Profiles ────────────────────────────────────────────────────────────
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Clients may change their name and company, never their role or email.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, company) on public.profiles to authenticated;

-- ── Requests ────────────────────────────────────────────────────────────
-- Clients see only their own rows. Inserts go through the server after the
-- Turnstile check, using the secret key, so there is no insert policy.
create policy "requests: client reads own" on public.requests
  for select to authenticated using (user_id = (select auth.uid()));

create policy "requests: admin reads all" on public.requests
  for select to authenticated using ((select public.is_admin()));

create policy "requests: admin updates" on public.requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke insert, delete on public.requests from authenticated, anon;
-- Admins may change workflow fields only; AI and Stripe fields are written by the server.
revoke update on public.requests from authenticated, anon;
grant update (status, price_cents) on public.requests to authenticated;

-- ── Articles ────────────────────────────────────────────────────────────
create policy "articles: anyone reads published" on public.articles
  for select to anon, authenticated using (published);

create policy "articles: admin reads all" on public.articles
  for select to authenticated using ((select public.is_admin()));

create policy "articles: admin inserts" on public.articles
  for insert to authenticated with check ((select public.is_admin()));

create policy "articles: admin updates" on public.articles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "articles: admin deletes" on public.articles
  for delete to authenticated using ((select public.is_admin()));

revoke insert, update, delete on public.articles from anon;
