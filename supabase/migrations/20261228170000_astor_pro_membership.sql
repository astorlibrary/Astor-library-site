-- Astor Pro: memberships, synchronised reading records and billing events.
--
-- Who may do what:
--   * A signed-in reader can read their own membership and read and write their
--     own reading records, through the functions below. No table is open to
--     them directly.
--   * The website's Worker records payments with billing_* functions. They ask
--     for a secret whose SHA-256 hash is kept here, so the Worker never holds a
--     key that can read the rest of the database. (AUTH_SETUP.md: no
--     service-role key in the Worker.)
--   * A membership says where it came from, so an app-store purchase or a gift
--     can sit beside a card payment without a change to the readers' side.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.billing_secrets (
  name text primary key,
  secret_sha256 bytea not null check (octet_length(secret_sha256) = 32),
  created_at timestamptz not null default now()
);

create table if not exists public.pro_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null check (source in ('stripe', 'apple', 'google', 'gift')),
  external_id text not null check (char_length(external_id) between 1 and 255),
  payment_ref text check (char_length(payment_ref) <= 255),
  plan text not null check (plan ~ '^[a-z][a-z0-9-]{0,39}$'),
  prices text not null default 'gb' check (prices ~ '^[a-z]{2,10}$'), -- the price list it was bought from
  status text not null check (status in ('active', 'past_due', 'ended')),
  renews boolean not null default false,
  started_at timestamptz not null default now(),
  period_end timestamptz,
  access_until timestamptz,
  provider_at timestamptz not null default now(),
  last_reminder_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, external_id)
);
create index if not exists pro_memberships_user_idx on public.pro_memberships (user_id);
create index if not exists pro_memberships_due_idx on public.pro_memberships (access_until) where status <> 'ended';

create table if not exists public.pro_customers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text not null unique check (stripe_customer_id ~ '^cus_[A-Za-z0-9]+$'),
  created_at timestamptz not null default now()
);

create table if not exists public.pro_billing_events (
  id text primary key check (char_length(id) <= 255),
  kind text not null check (char_length(kind) <= 100),
  received_at timestamptz not null default now()
);

create table if not exists public.pro_reading_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now()
);

-- Which editions a member opened today, kept only to stop an account being
-- used to copy the library wholesale. Rows are deleted after two days.
create table if not exists private.pro_daily_opens (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  edition text not null check (edition ~ '^[a-z][a-z0-9-]{0,99}$'),
  primary key (user_id, day, edition)
);

alter table private.billing_secrets enable row level security;
alter table private.pro_daily_opens enable row level security;
alter table public.pro_memberships enable row level security;
alter table public.pro_customers enable row level security;
alter table public.pro_billing_events enable row level security;
alter table public.pro_reading_state enable row level security;
revoke all on private.billing_secrets, private.pro_daily_opens from public, anon, authenticated;
revoke all on public.pro_memberships, public.pro_customers, public.pro_billing_events, public.pro_reading_state
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Reader functions
-- ---------------------------------------------------------------------------

create or replace function private.pro_is_current(m public.pro_memberships)
returns boolean language sql stable set search_path = '' as $$
  select m.status in ('active', 'past_due') and (m.access_until is null or m.access_until > now());
$$;

create or replace function private.pro_membership_json(m public.pro_memberships)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'source', m.source, 'plan', m.plan, 'prices', m.prices, 'renews', m.renews,
    'status', case when private.pro_is_current(m) then m.status else 'ended' end,
    'startedAt', m.started_at, 'periodEnd', m.period_end, 'accessUntil', m.access_until);
$$;

-- The membership that lasts longest, or the most recent one that has ended.
create or replace function public.my_pro_membership()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  reader uuid := auth.uid();
  chosen public.pro_memberships;
begin
  if reader is null then raise exception 'sign in required' using errcode = '28000'; end if;
  select * into chosen from public.pro_memberships m
   where m.user_id = reader
   order by private.pro_is_current(m) desc, m.renews desc, m.access_until desc nulls first, m.updated_at desc
   limit 1;
  if not found then return jsonb_build_object('active', false, 'membership', null); end if;
  return jsonb_build_object('active', private.pro_is_current(chosen), 'membership', private.pro_membership_json(chosen));
end;
$$;

-- What the Worker needs to act on a reader's own request (cancel, card page).
create or replace function public.my_pro_billing()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  reader uuid := auth.uid();
begin
  if reader is null then raise exception 'sign in required' using errcode = '28000'; end if;
  return jsonb_build_object(
    'customer', (select c.stripe_customer_id from public.pro_customers c where c.user_id = reader),
    'memberships', coalesce((
      select jsonb_agg(private.pro_membership_json(m) || jsonb_build_object('externalId', m.external_id, 'paymentRef', m.payment_ref)
                       order by m.access_until desc nulls first)
        from public.pro_memberships m where m.user_id = reader and private.pro_is_current(m)), '[]'::jsonb));
end;
$$;

create or replace function public.open_pro_edition(p_edition text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  reader uuid := auth.uid();
  until timestamptz;
  current_member boolean;
  opened integer;
begin
  if reader is null then raise exception 'sign in required' using errcode = '28000'; end if;
  if p_edition is null or p_edition !~ '^[a-z][a-z0-9-]{0,99}$' then
    raise exception 'unknown edition' using errcode = '22023';
  end if;
  select true, case when bool_or(m.access_until is null) then null else max(m.access_until) end
    into current_member, until
    from public.pro_memberships m where m.user_id = reader and private.pro_is_current(m)
    group by m.user_id;
  if current_member is not true then return jsonb_build_object('allowed', false, 'reason', 'membership'); end if;
  insert into private.pro_daily_opens (user_id, edition) values (reader, p_edition) on conflict do nothing;
  select count(*) into opened from private.pro_daily_opens o
   where o.user_id = reader and o.day = (now() at time zone 'utc')::date;
  if opened > 40 then return jsonb_build_object('allowed', false, 'reason', 'limit'); end if;
  return jsonb_build_object('allowed', true, 'accessUntil', until);
end;
$$;

create or replace function public.get_pro_state()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  reader uuid := auth.uid();
  found_state public.pro_reading_state;
begin
  if reader is null then raise exception 'sign in required' using errcode = '28000'; end if;
  select * into found_state from public.pro_reading_state s where s.user_id = reader;
  if not found then return jsonb_build_object('revision', 0, 'state', null); end if;
  return jsonb_build_object('revision', found_state.revision, 'state', found_state.state);
end;
$$;

-- Saves only over the copy the reader last saw. A member may keep up to 1 MB
-- of records; another signed-in reader 128 kB, and never loses what is there.
create or replace function public.save_pro_state(p_revision bigint, p_state jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  reader uuid := auth.uid();
  existing public.pro_reading_state;
  size integer := octet_length(p_state::text);
  allowance integer;
  next_revision bigint;
begin
  if reader is null then raise exception 'sign in required' using errcode = '28000'; end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object' or p_state ->> 'schemaVersion' is distinct from '1'
     or jsonb_typeof(p_state -> 'saved') is distinct from 'array' or jsonb_typeof(p_state -> 'marks') is distinct from 'array'
     or jsonb_typeof(p_state -> 'progress') is distinct from 'object' or jsonb_typeof(p_state -> 'settings') is distinct from 'object'
     or p_revision is null or p_revision < 0 then
    raise exception 'invalid reading records' using errcode = '22023';
  end if;
  select case when exists (select 1 from public.pro_memberships m where m.user_id = reader and private.pro_is_current(m))
              then 1048576 else 131072 end into allowance;
  select * into existing from public.pro_reading_state s where s.user_id = reader for update;
  if existing.user_id is not null then allowance := least(1048576, greatest(allowance, octet_length(existing.state::text))); end if;
  if size > allowance then return jsonb_build_object('outcome', 'too-large'); end if;
  if existing.user_id is null then
    if p_revision <> 0 then return jsonb_build_object('outcome', 'conflict', 'revision', 0, 'state', null); end if;
    insert into public.pro_reading_state (user_id, state) values (reader, p_state)
      on conflict (user_id) do nothing returning revision into next_revision;
    if next_revision is null then
      select * into existing from public.pro_reading_state s where s.user_id = reader;
      return jsonb_build_object('outcome', 'conflict', 'revision', existing.revision, 'state', existing.state);
    end if;
    return jsonb_build_object('outcome', 'saved', 'revision', next_revision);
  end if;
  if existing.revision <> p_revision then
    return jsonb_build_object('outcome', 'conflict', 'revision', existing.revision, 'state', existing.state);
  end if;
  update public.pro_reading_state s set state = p_state, revision = s.revision + 1, updated_at = now()
   where s.user_id = reader returning s.revision into next_revision;
  return jsonb_build_object('outcome', 'saved', 'revision', next_revision);
end;
$$;

-- ---------------------------------------------------------------------------
-- Billing functions, for the Worker only
-- ---------------------------------------------------------------------------

create or replace function private.require_billing_secret(p_secret text)
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if p_secret is null or char_length(p_secret) < 32 or not exists (
    select 1 from private.billing_secrets s
     where s.secret_sha256 = pg_catalog.sha256(pg_catalog.convert_to(p_secret, 'UTF8'))
  ) then raise exception 'not permitted' using errcode = '42501'; end if;
end;
$$;

create or replace function public.billing_link_customer(p_secret text, p_user uuid, p_customer text)
returns text language plpgsql security definer set search_path = '' as $$
declare kept text;
begin
  perform private.require_billing_secret(p_secret);
  insert into public.pro_customers (user_id, stripe_customer_id) values (p_user, p_customer)
    on conflict (user_id) do nothing;
  select c.stripe_customer_id into kept from public.pro_customers c where c.user_id = p_user;
  return kept;
end;
$$;

-- Records one payment event. Each event is applied once, and an event older
-- than the one already recorded never overwrites it.
--   kind 'membership'  a renewing membership as it now stands
--   kind 'pass'        a fixed period, paid once; it adds to time already held
--   kind 'end-pass'    a pass that has been refunded or disputed
create or replace function public.billing_apply(p_secret text, p_event jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  event_id text := p_event ->> 'eventId';
  reader uuid;
  held timestamptz;
  finish timestamptz;
  affected public.pro_memberships;
begin
  perform private.require_billing_secret(p_secret);
  if event_id is null then raise exception 'event id required' using errcode = '22023'; end if;
  insert into public.pro_billing_events (id, kind) values (event_id, coalesce(p_event ->> 'eventType', 'unknown'))
    on conflict (id) do nothing;
  if not found then return jsonb_build_object('outcome', 'duplicate'); end if;

  if p_event ->> 'kind' = 'end-pass' then
    select * into affected from public.pro_memberships m
     where m.source = p_event ->> 'source' and m.payment_ref = p_event ->> 'paymentRef' and not m.renews for update;
    if not found then return jsonb_build_object('outcome', 'ignored'); end if;
    if affected.status = 'ended' then
      return jsonb_build_object('outcome', 'already', 'userId', affected.user_id, 'membership', private.pro_membership_json(affected));
    end if;
    update public.pro_memberships m
       set status = 'ended', access_until = least(coalesce(m.access_until, now()), now()), updated_at = now()
     where m.id = affected.id returning * into affected;
    return jsonb_build_object('outcome', 'ended', 'userId', affected.user_id, 'membership', private.pro_membership_json(affected));
  end if;

  reader := (p_event ->> 'userId')::uuid;
  if not exists (select 1 from auth.users u where u.id = reader) then
    return jsonb_build_object('outcome', 'no-account');
  end if;

  if p_event ->> 'kind' = 'pass' then
    perform 1 from auth.users u where u.id = reader for update;
    select max(m.access_until) into held from public.pro_memberships m
     where m.user_id = reader and private.pro_is_current(m) and m.renews = false;
    finish := greatest(now(), coalesce(held, now())) + make_interval(months => (p_event ->> 'months')::integer);
    insert into public.pro_memberships (user_id, source, external_id, payment_ref, plan, prices, status, renews, period_end, access_until, provider_at)
    values (reader, p_event ->> 'source', p_event ->> 'externalId', p_event ->> 'paymentRef', p_event ->> 'plan', coalesce(p_event ->> 'prices', 'gb'), 'active', false,
            finish, finish, (p_event ->> 'providerAt')::timestamptz)
    on conflict (source, external_id) do nothing returning * into affected;
    if affected.id is not null then
      return jsonb_build_object('outcome', 'applied', 'userId', reader, 'membership', private.pro_membership_json(affected));
    end if;
    select * into affected from public.pro_memberships m
     where m.source = p_event ->> 'source' and m.external_id = p_event ->> 'externalId';
    return jsonb_build_object('outcome', 'already', 'userId', affected.user_id, 'membership', private.pro_membership_json(affected));
  end if;

  if p_event ->> 'kind' <> 'membership' then raise exception 'unknown event kind' using errcode = '22023'; end if;
  insert into public.pro_memberships as m
    (user_id, source, external_id, plan, prices, status, renews, started_at, period_end, access_until, provider_at)
  values (reader, p_event ->> 'source', p_event ->> 'externalId', p_event ->> 'plan', coalesce(p_event ->> 'prices', 'gb'), p_event ->> 'status',
          (p_event ->> 'renews')::boolean, coalesce((p_event ->> 'startedAt')::timestamptz, now()),
          (p_event ->> 'periodEnd')::timestamptz, (p_event ->> 'accessUntil')::timestamptz, (p_event ->> 'providerAt')::timestamptz)
  on conflict (source, external_id) do update
    set plan = excluded.plan, prices = excluded.prices, status = excluded.status, renews = excluded.renews, period_end = excluded.period_end,
        access_until = excluded.access_until, provider_at = excluded.provider_at, updated_at = now()
    where m.provider_at <= excluded.provider_at and m.user_id = excluded.user_id
  returning * into affected;
  if affected.id is null then
    select * into affected from public.pro_memberships m
     where m.source = p_event ->> 'source' and m.external_id = p_event ->> 'externalId';
    return jsonb_build_object('outcome', 'stale', 'userId', affected.user_id, 'membership', private.pro_membership_json(affected));
  end if;
  return jsonb_build_object('outcome', 'applied', 'userId', reader, 'membership', private.pro_membership_json(affected));
end;
$$;

-- Where to write to a member, found from the payment provider's customer id.
create or replace function public.billing_contact(p_secret text, p_customer text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_billing_secret(p_secret);
  return (select jsonb_build_object('userId', u.id, 'email', u.email)
            from public.pro_customers c join auth.users u on u.id = c.user_id where c.stripe_customer_id = p_customer);
end;
$$;

-- An event whose handling failed part-way is forgotten, so that the payment
-- provider's next attempt is applied.
create or replace function public.billing_forget_event(p_secret text, p_event text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_billing_secret(p_secret);
  delete from public.pro_billing_events e where e.id = p_event;
end;
$$;

-- Renewing members who are due the six-monthly reminder. A row is claimed as
-- it is returned; the Worker releases it if the message could not be sent.
create or replace function public.billing_claim_reminders(p_secret text, p_limit integer default 20)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare claimed jsonb;
begin
  perform private.require_billing_secret(p_secret);
  with due as (
    select m.id, m.last_reminder_at as previous from public.pro_memberships m
     where m.renews and m.status = 'active' and m.period_end > now()
       and coalesce(m.last_reminder_at, m.started_at) < now() - interval '5 months'
       and m.period_end < now() + interval '14 days' and m.period_end > now() + interval '3 days'
     order by m.period_end limit least(greatest(p_limit, 1), 100) for update skip locked
  ), marked as (
    update public.pro_memberships m set last_reminder_at = now() from due where m.id = due.id
    returning m.id, m.user_id, m.plan, m.prices, m.period_end, due.previous
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', marked.id, 'email', u.email, 'plan', marked.plan, 'prices', marked.prices,
           'periodEnd', marked.period_end, 'previous', marked.previous)), '[]'::jsonb)
    into claimed from marked join auth.users u on u.id = marked.user_id;
  return claimed;
end;
$$;

create or replace function public.billing_release_reminder(p_secret text, p_id uuid, p_previous timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_billing_secret(p_secret);
  update public.pro_memberships m set last_reminder_at = p_previous where m.id = p_id;
end;
$$;

create or replace function public.billing_housekeeping(p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare ended integer;
begin
  perform private.require_billing_secret(p_secret);
  update public.pro_memberships m set status = 'ended', renews = false, updated_at = now()
   where m.status <> 'ended' and m.access_until is not null and m.access_until < now() - interval '7 days';
  get diagnostics ended = row_count;
  delete from public.pro_billing_events e where e.received_at < now() - interval '90 days';
  delete from private.pro_daily_opens o where o.day < (now() at time zone 'utc')::date - 1;
  return jsonb_build_object('ended', ended, 'members',
    (select count(distinct m.user_id) from public.pro_memberships m where private.pro_is_current(m)));
end;
$$;

-- One page of the nightly copy that the Worker keeps in private storage.
create or replace function public.billing_backup_page(p_secret text, p_after uuid default null, p_limit integer default 200)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare page jsonb; last_id uuid;
begin
  perform private.require_billing_secret(p_secret);
  with readers as (
    select u.id from auth.users u
     where (p_after is null or u.id > p_after)
       and (exists (select 1 from public.pro_memberships m where m.user_id = u.id)
         or exists (select 1 from public.pro_reading_state s where s.user_id = u.id))
     order by u.id limit least(greatest(p_limit, 1), 500)
  )
  select jsonb_agg(jsonb_build_object('userId', r.id,
           'customer', (select c.stripe_customer_id from public.pro_customers c where c.user_id = r.id),
           'memberships', (select jsonb_agg(to_jsonb(m)) from public.pro_memberships m where m.user_id = r.id),
           'reading', (select to_jsonb(s) from public.pro_reading_state s where s.user_id = r.id)) order by r.id),
         (array_agg(r.id order by r.id desc))[1]
    into page, last_id from readers r;
  return jsonb_build_object('next', last_id, 'rows', coalesce(page, '[]'::jsonb));
end;
$$;

revoke all on function private.pro_is_current(public.pro_memberships) from public, anon, authenticated;
revoke all on function private.pro_membership_json(public.pro_memberships) from public, anon, authenticated;
revoke all on function private.require_billing_secret(text) from public, anon, authenticated;

revoke all on function public.my_pro_membership(), public.my_pro_billing(), public.open_pro_edition(text),
  public.get_pro_state(), public.save_pro_state(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.my_pro_membership(), public.my_pro_billing(), public.open_pro_edition(text),
  public.get_pro_state(), public.save_pro_state(bigint, jsonb) to authenticated;

revoke all on function public.billing_link_customer(text, uuid, text), public.billing_apply(text, jsonb),
  public.billing_contact(text, text),
  public.billing_forget_event(text, text), public.billing_claim_reminders(text, integer),
  public.billing_release_reminder(text, uuid, timestamptz), public.billing_housekeeping(text),
  public.billing_backup_page(text, uuid, integer) from public, anon, authenticated;
grant execute on function public.billing_link_customer(text, uuid, text), public.billing_apply(text, jsonb),
  public.billing_contact(text, text),
  public.billing_forget_event(text, text), public.billing_claim_reminders(text, integer),
  public.billing_release_reminder(text, uuid, timestamptz), public.billing_housekeeping(text),
  public.billing_backup_page(text, uuid, integer) to anon;
