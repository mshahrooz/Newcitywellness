alter table public.wellness_videos add column if not exists categories text[] not null default '{}';
alter table public.wellness_videos add column if not exists thumbnail text;
update public.wellness_videos set categories=array[topic] where cardinality(categories)=0;
update public.wellness_videos set visible=false where kind='demo';
update storage.buckets set allowed_mime_types=array['video/mp4','image/jpeg','image/png','image/webp'] where id='wellness-videos';
