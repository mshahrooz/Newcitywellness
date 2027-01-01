alter table public.wellness_videos add column display_order integer check (display_order > 0);

-- Commit the full permutation or nothing. Reject stale tabs, duplicates and foreign IDs.
create function public.order_wellness_videos(scope_name text, previous_ids text[], ordered_ids text[])
returns boolean language plpgsql security invoker set search_path = '' as $$
declare current_ids text[];
begin
  lock table public.wellness_videos in share row exclusive mode;
  select array_agg(id order by
    case when scope_name is null then display_order else series_order end asc nulls first,
    created_at desc, id)
  into current_ids from public.wellness_videos where scope_name is null or series=scope_name;
  if current_ids is null or current_ids is distinct from previous_ids
    or cardinality(ordered_ids) is distinct from cardinality(current_ids)
    or not (ordered_ids @> current_ids) then return false;
  end if;
  if scope_name is null then
    update public.wellness_videos v set display_order=o.pos
      from unnest(ordered_ids) with ordinality o(id,pos) where o.id=v.id;
  else
    -- Keep the existing slot numbers, including intentional gaps.
    update public.wellness_videos v set series_order=old.series_order
      from unnest(ordered_ids,previous_ids) as o(id,old_id)
      join public.wellness_videos old on old.id=o.old_id where v.id=o.id;
  end if;
  return true;
end $$;
revoke execute on function public.order_wellness_videos(text,text[],text[]) from public,anon,authenticated;
grant execute on function public.order_wellness_videos(text,text[],text[]) to service_role;
