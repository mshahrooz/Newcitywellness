-- Fixed Vault entry. Only server functions may use these RPCs.
create function public.read_clinic_google_connection() returns jsonb
language sql security definer set search_path = '' as $$
  select decrypted_secret::jsonb from vault.decrypted_secrets where name='ncw_google_profile_v1'
$$;
create function public.save_clinic_google_connection(connection_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  existing uuid;
begin
  if connection_data->>'location' is null or connection_data->>'location' !~ '^accounts/[0-9]+/locations/[0-9]+$'
    or not (connection_data ?& array['client_id','client_secret','refresh_token']) then
    raise exception 'Invalid profile connection';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(103413102);
  select id into existing from vault.secrets where name='ncw_google_profile_v1';
  if existing is null then
    perform vault.create_secret(connection_data::text, 'ncw_google_profile_v1');
  else
    perform vault.update_secret(existing, connection_data::text);
  end if;
end;
$$;
revoke all on function public.read_clinic_google_connection(), public.save_clinic_google_connection(jsonb) from public,anon,authenticated;
grant execute on function public.read_clinic_google_connection(), public.save_clinic_google_connection(jsonb) to service_role;
