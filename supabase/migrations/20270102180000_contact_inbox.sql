create table public.contact_inbox (
  id uuid primary key,
  received_at timestamptz not null default now(),
  name text not null check(length(name)<=161),
  email text not null check(length(email) between 3 and 254),
  phone text not null check(length(phone)<=40),
  message text not null check(length(message) between 1 and 1000),
  status text not null default 'New' check(status in ('New','Reviewed','Replied','Closed')),
  notes text not null default '' check(length(notes)<=3000),
  revision uuid not null default gen_random_uuid(),
  searchable text generated always as (name||' '||email||' '||phone||' '||message) stored
);
create index contact_inbox_recent on public.contact_inbox(received_at desc,id);
alter table public.contact_inbox enable row level security;
revoke all on public.contact_inbox from public,anon,authenticated,service_role;
grant select,insert,update(status,notes,revision) on public.contact_inbox to service_role;

create function public.receive_contact(inquiry_id uuid, sender_name text, sender_email text, sender_phone text, inquiry text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(251804452);
  if exists(select 1 from public.contact_inbox where id=inquiry_id) then
    return exists(select 1 from public.contact_inbox where id=inquiry_id and email=sender_email and message=inquiry and name=sender_name and phone=sender_phone);
  end if;
  if (select count(*) from public.contact_inbox where received_at > now()-interval '5 minutes') >= 60
    or (select count(*) from public.contact_inbox where received_at > now()-interval '5 minutes' and lower(email)=lower(sender_email)) >= 5 then
    return false;
  end if;
  insert into public.contact_inbox(id,name,email,phone,message) values(inquiry_id,sender_name,sender_email,sender_phone,inquiry);
  return true;
end;
$$;
revoke all on function public.receive_contact(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.receive_contact(uuid,text,text,text,text) to service_role;
