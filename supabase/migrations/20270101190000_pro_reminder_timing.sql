-- A reminder comes before the last payment of each six months of a monthly
-- membership (Digital Markets, Competition and Consumers Act 2024, section 258).
-- Counting five months from the last reminder brought the second a month early.
create or replace function public.billing_claim_reminders(p_secret text, p_limit integer default 20)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare claimed jsonb;
begin
  perform private.require_billing_secret(p_secret);
  with due as (
    select m.id, m.last_reminder_at as previous from public.pro_memberships m
     where m.renews and m.status = 'active' and m.period_end > now()
       and case when m.last_reminder_at is null then m.started_at < now() - interval '5 months'
                else m.last_reminder_at < now() - interval '5 months 15 days' end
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
