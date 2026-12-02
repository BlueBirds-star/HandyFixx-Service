-- Show the assigned technician's name and phone number on the tracking page
-- while the job is assigned or actively in progress, and clear them once done.
create or replace function public.lookup_enquiry(p_code text)
returns jsonb language sql stable security definer set search_path = ''
as $f$
 select case when e.id is null then null else jsonb_build_object(
  'code',e.code,'status',e.status,'service',e.service,'is_emergency',e.is_emergency,'created_at',e.created_at,
  'technician_name',case when e.status in ('assigned','confirmed','on_the_way','working')
    then nullif(btrim(p.full_name),'') else null end,
  'technician_phone',case when e.status in ('assigned','confirmed','on_the_way','working')
    and p.phone ~ '^[+0-9() .-]{7,30}$' then btrim(p.phone) else null end,
  'updates',coalesce((select jsonb_agg(jsonb_build_object('status',u.status,'message',u.message,'created_at',u.created_at) order by u.created_at)
    from public.job_updates u where u.enquiry_id=e.id),'[]'::jsonb)
 ) end
 from (select upper(btrim(coalesce(p_code,''))) code) c
 left join public.enquiries e on e.code=c.code and c.code ~ '^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$'
 left join public.profiles p on p.id=e.assigned_to and p.active and p.role='technician';
$f$;
revoke all on function public.lookup_enquiry(text) from public,anon,authenticated;
grant execute on function public.lookup_enquiry(text) to service_role;

notify pgrst, 'reload schema';
