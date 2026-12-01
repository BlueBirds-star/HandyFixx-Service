-- Store technician phone numbers so customers can call the assigned technician
-- after acceptance. The public tracking RPC only returns these details while
-- the active job is in progress, and clears them as soon as it is marked done.
alter table public.profiles
  add column if not exists phone text not null default '';

create or replace function public.lookup_enquiry(p_code text)
returns jsonb language sql stable security definer set search_path = ''
as $f$
 select case when e.id is null then null else jsonb_build_object(
  'code',e.code,'status',e.status,'service',e.service,'is_emergency',e.is_emergency,'created_at',e.created_at,
  'technician_name',case when e.status in ('confirmed','on_the_way','working')
    and p.phone ~ '^[+0-9() .-]{7,30}$' then nullif(btrim(p.full_name),'') else null end,
  'technician_phone',case when e.status in ('confirmed','on_the_way','working')
    and p.phone ~ '^[+0-9() .-]{7,30}$' then btrim(p.phone) else null end,
  'updates',coalesce((select jsonb_agg(jsonb_build_object('status',u.status,'message',u.message,'created_at',u.created_at) order by u.created_at)
    from public.job_updates u where u.enquiry_id=e.id),'[]'::jsonb)
 ) end
 from (select upper(btrim(coalesce(p_code,''))) code) c
 left join public.enquiries e on e.code=c.code and c.code ~ '^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$'
 left join public.profiles p on p.id=e.assigned_to and p.active and p.role='technician';
$f$;
revoke all on function public.lookup_enquiry(text) from public,authenticated;
grant execute on function public.lookup_enquiry(text) to anon;

notify pgrst, 'reload schema';
