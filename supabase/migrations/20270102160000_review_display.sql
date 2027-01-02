create table public.wellness_review_display (
  id text primary key check (id='google'),
  settings jsonb not null check(jsonb_typeof(settings)='object'),
  revision uuid not null default gen_random_uuid()
);
alter table public.wellness_review_display enable row level security;
revoke all on public.wellness_review_display from public,anon,authenticated;
grant select on public.wellness_review_display to anon,authenticated;
grant select,update on public.wellness_review_display to service_role;
create policy "Read public review appearance" on public.wellness_review_display for select to anon,authenticated using (true);
insert into public.wellness_review_display(id,settings) values ('google','{}');
