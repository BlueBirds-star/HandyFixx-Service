-- Keep the public tracking function callable only by the trusted Next.js server.
revoke all on function public.lookup_enquiry(text) from public, anon, authenticated;
grant execute on function public.lookup_enquiry(text) to service_role;

-- Route public enquiry submission through the Next.js validation, consent, and
-- rate-limit checks. Older signatures are revoked so they cannot bypass them.
revoke all on function public.submit_enquiry(text,text,text,text,text,boolean) from public, anon, authenticated;
revoke all on function public.submit_enquiry(text,text,text,text,text,boolean,boolean) from public, anon, authenticated;
revoke all on function public.submit_enquiry(text,text,text,text,text,boolean,boolean,text) from public, anon, authenticated;
grant execute on function public.submit_enquiry(text,text,text,text,text,boolean,boolean,text) to service_role;

-- Store one counter per action and hashed client address. The service role is the
-- only role allowed to access this table or increment counters.
create table if not exists public.api_rate_limits (
  bucket text not null,
  key_hash text not null,
  window_started_at timestamptz not null,
  hits integer not null check (hits > 0),
  primary key (bucket, key_hash)
);

alter table public.api_rate_limits enable row level security;
revoke all on table public.api_rate_limits from public, anon, authenticated;
grant all on table public.api_rate_limits to service_role;

create or replace function public.consume_api_rate_limit(
  p_bucket text,
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $f$
declare
  v_window_start timestamptz;
  v_hits integer;
begin
  if p_bucket not in ('login', 'recovery', 'password_reset', 'enquiry', 'tracking')
    or p_key_hash !~ '^[0-9a-f]{64}$'
    or p_limit not between 1 and 1000
    or p_window_seconds not between 1 and 86400 then
    raise exception 'Invalid rate limit parameters' using errcode = '22023';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from statement_timestamp()) / p_window_seconds) * p_window_seconds
  );

  insert into public.api_rate_limits (bucket, key_hash, window_started_at, hits)
  values (p_bucket, p_key_hash, v_window_start, 1)
  on conflict (bucket, key_hash) do update
    set hits = case
      when public.api_rate_limits.window_started_at = excluded.window_started_at
        then public.api_rate_limits.hits + 1
      else 1
    end,
    window_started_at = excluded.window_started_at
  returning hits into v_hits;

  return v_hits <= p_limit;
end;
$f$;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, text, integer, integer) to service_role;

notify pgrst, 'reload schema';
