create table public.wellness_videos (
  id text primary key default gen_random_uuid()::text,
  title text not null check (length(title) between 1 and 95),
  topic text not null check (length(topic) between 1 and 40),
  description text not null default '' check (length(description)<=220),
  cover text not null check (cover in ('breath','listen','tea','walk','color','evening')),
  kind text not null check (kind in ('mp4','youtube','demo')),
  source text not null,
  transcript text not null default '',
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  unique(kind,source)
);
alter table public.wellness_videos enable row level security;
revoke all on public.wellness_videos from anon, authenticated, public;
grant select on public.wellness_videos to anon, authenticated;
grant select,insert,update on public.wellness_videos to service_role;
create policy "Read listed wellness videos" on public.wellness_videos
  for select to anon,authenticated using (visible);

insert into public.wellness_videos (id,topic,title,description,cover,kind,source,transcript,created_at) values
('breath', 'Breath & Movement', 'A moment with your breath', 'Notice one ordinary breath.', 'breath', 'demo', 'breath', 'Let your breath find its own pace. Notice where you feel it most. At the nose? In the chest? Follow one breath all the way out.', now() - interval '1 seconds'),
('listen', 'Mindfulness', 'Listening in layers', 'A listening exercise for wherever you are.', 'listen', 'demo', 'listen', 'Listen for the farthest sound. Now notice something closer. Can you hear a quieter sound? Let the sounds blend together.', now() - interval '2 seconds'),
('tea', 'Daily Rituals', 'The first sip', 'Give a familiar drink a little more attention.', 'tea', 'demo', 'tea', 'Take a moment with your cup. Notice its weight in your hands. What scent do you pick up? Take a sip and notice the taste.', now() - interval '3 seconds'),
('walk', 'Breath & Movement', 'A walk at your own pace', 'Bring your attention to a few familiar steps.', 'walk', 'demo', 'walk', 'On your next walk, notice a step. Feel the surface under your feet. Listen to the rhythm of your steps. What do you notice along the way?', now() - interval '4 seconds'),
('color', 'Mindfulness', 'A study in color', 'Look for shades you might usually miss.', 'color', 'demo', 'color', 'Choose a color you can see. Find it somewhere else nearby. Look for a lighter shade. Where does that color meet shadow?', now() - interval '5 seconds'),
('evening', 'Daily Rituals', 'One line before bed', 'A small writing prompt to close the day.', 'evening', 'demo', 'evening', 'Think of a small moment from today. Where were you? Recall one detail you want to keep. Write it down in a single line.', now() - interval '6 seconds');
