create table if not exists public.wellness_featured_testimonials (
  id text primary key check (id='home'),
  review_ids text[] not null check (cardinality(review_ids)=3)
);
alter table public.wellness_featured_testimonials enable row level security;
create policy "Public featured testimonial IDs" on public.wellness_featured_testimonials for select to anon, authenticated using (true);
revoke all on public.wellness_featured_testimonials from anon, authenticated;
grant select on public.wellness_featured_testimonials to anon, authenticated;
grant all on public.wellness_featured_testimonials to service_role;
