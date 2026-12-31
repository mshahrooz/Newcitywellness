-- Only count requests. Do not persist any Google content, users or IP addresses.
create table public.wellness_places_usage (
  month_start date primary key,
  requests int not null check(requests between 1 and 900)
);
alter table public.wellness_places_usage enable row level security;
revoke all on public.wellness_places_usage from public,anon,authenticated;
grant select,insert,update on public.wellness_places_usage to service_role;

create function public.reserve_wellness_place_request() returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.wellness_places_usage as usage (month_start,requests)
    values (date_trunc('month',now() at time zone 'America/Los_Angeles')::date,1)
    on conflict(month_start) do update set requests=usage.requests+1 where usage.requests < 900;
  return found;
end $$;
revoke execute on function public.reserve_wellness_place_request() from public,anon,authenticated;
grant execute on function public.reserve_wellness_place_request() to service_role;
