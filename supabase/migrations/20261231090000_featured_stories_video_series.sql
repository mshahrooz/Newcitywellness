-- Extend an existing three-story selection without replacing the publisher's choices.
alter table public.wellness_featured_testimonials
  drop constraint wellness_featured_testimonials_review_ids_check;
update public.wellness_featured_testimonials f
set review_ids = f.review_ids || array(
  select story from unnest(array['story-pp','story-ch','story-ab','story-sb','story-dg']) with ordinality as s(story,pos)
  where not story = any(f.review_ids) order by pos limit 2
) where cardinality(f.review_ids) = 3;
alter table public.wellness_featured_testimonials
  add constraint wellness_featured_testimonials_review_ids_check check (cardinality(review_ids) = 5);

alter table public.wellness_videos
  add column series text,
  add column series_order integer,
  add constraint wellness_series_valid check (
    (series is null and series_order is null) or
    (series is not null and length(btrim(series)) between 1 and 80 and series_order is not null and series_order between 1 and 999)
  ),
  add constraint wellness_series_slot unique(series,series_order) deferrable initially immediate;

-- Swap two positions in one statement. Only the authenticated publisher function has write access.
create function public.swap_wellness_videos(first_id text, second_id text, series_name text, first_pos int, second_pos int)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  perform id from public.wellness_videos
    where series = series_name and ((id=first_id and series_order=first_pos) or (id=second_id and series_order=second_pos))
    order by id for update;
  if (select count(*) from public.wellness_videos
      where series = series_name and ((id=first_id and series_order=first_pos) or (id=second_id and series_order=second_pos))) <> 2
    then return false;
  end if;
  update public.wellness_videos
    set series_order = case when id=first_id then second_pos else first_pos end
    where id in (first_id,second_id);
  return true;
end $$;
revoke execute on function public.swap_wellness_videos(text,text,text,int,int) from public,anon,authenticated;
grant execute on function public.swap_wellness_videos(text,text,text,int,int) to service_role;
