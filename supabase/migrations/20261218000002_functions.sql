-- Helpers, triggers and RPCs.

-- Is the caller an admin who has passed two-step verification in this session?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  ) and coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2';
$$;

-- updated_at bookkeeping
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger requests_touch before update on public.requests
  for each row execute function public.touch_updated_at();
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

-- First move out of "new" counts as the first reply; publishing stamps published_at.
create or replace function public.requests_status_stamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status = 'new' and new.status <> 'new' and new.first_reply_at is null then
    new.first_reply_at := now();
  end if;
  if new.status = 'paid' and new.paid_at is null then
    new.paid_at := now();
  end if;
  return new;
end $$;
create trigger requests_status_stamp before update of status on public.requests
  for each row execute function public.requests_status_stamp();

create or replace function public.articles_publish_stamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.published and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;
create trigger articles_publish_stamp before insert or update of published on public.articles
  for each row execute function public.articles_publish_stamp();

-- New auth user → profile (always a client; admins are promoted by hand).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Once an email is confirmed, earlier requests sent from that address join the account.
create or replace function public.link_requests_to_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null then
    update public.requests
       set user_id = new.id
     where user_id is null and lower(email) = lower(new.email);
  end if;
  return new;
end $$;
create trigger on_auth_user_confirmed after insert or update of email_confirmed_at on auth.users
  for each row execute function public.link_requests_to_user();

-- And a request sent later from a confirmed address joins it straight away.
create or replace function public.requests_attach_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is null then
    select u.id into new.user_id
      from auth.users u
     where lower(u.email) = lower(new.email) and u.email_confirmed_at is not null
     limit 1;
  end if;
  return new;
end $$;
create trigger requests_attach_user before insert on public.requests
  for each row execute function public.requests_attach_user();

-- Atomic daily quota for AI calls. Returns true when the call may proceed.
create or replace function public.consume_ai_quota(p_bucket text, p_limit integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  used integer;
begin
  insert into public.ai_usage as u (day, bucket, count)
  values (current_date, p_bucket, 1)
  on conflict (day, bucket) do update
     set count = u.count + 1
   where u.count < p_limit
  returning u.count into used;
  return used is not null;
end $$;
revoke all on function public.consume_ai_quota(text, integer) from public, anon, authenticated;

-- Keep-alive ping (service role only).
create or replace function public.beat(p_source text)
returns timestamptz language sql security definer set search_path = '' as $$
  update public.heartbeat set beat_at = now(), source = left(p_source, 40) where id = 1 returning beat_at;
$$;
revoke all on function public.beat(text) from public, anon, authenticated;

-- Dashboard figures. Runs as the caller, so RLS decides what is counted.
create or replace function public.admin_metrics()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'new_7d',  (select count(*) from public.requests where created_at >= now() - interval '7 days'),
    'prev_7d', (select count(*) from public.requests where created_at >= now() - interval '14 days' and created_at < now() - interval '7 days'),
    'daily',   (select coalesce(jsonb_agg(n order by d), '[]'::jsonb) from (
                  select d, count(r.id) as n
                    from generate_series(current_date - 6, current_date, interval '1 day') as d
                    left join public.requests r on r.created_at::date = d::date
                   group by d) s),
    'median_reply_minutes', (select round(percentile_cont(0.5) within group (order by extract(epoch from first_reply_at - created_at) / 60)::numeric)
                               from public.requests where first_reply_at is not null and created_at >= now() - interval '30 days'),
    'collected_month_cents', (select coalesce(sum(price_cents), 0) from public.requests
                               where status in ('paid', 'done') and paid_at >= date_trunc('month', now())),
    'failed_month', (select count(*) from public.requests where status = 'payment_failed' and updated_at >= date_trunc('month', now())),
    'open', (select count(*) from public.requests where status in ('new', 'in_review', 'awaiting_payment')),
    'by_category', (select coalesce(jsonb_object_agg(cat, n), '{}'::jsonb) from (
                      select coalesce(ai_category, 'Unsorted') as cat, count(*) as n
                        from public.requests where created_at >= now() - interval '30 days' group by 1) c)
  );
$$;
grant execute on function public.admin_metrics() to authenticated;
