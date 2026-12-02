-- Keep technician declines internal to HandyFix staff while still notifying
-- customers when an administrator declines a request.
create or replace function public.enforce_enquiry_transition()
returns trigger language plpgsql set search_path = ''
as $f$
declare
 next_status text;
begin
 if new.status is distinct from old.status then
  if private.is_admin() then
   if not ((old.status='new' and new.status in ('accepted','declined','deleted'))
    or (old.status='accepted' and new.status in ('assigned','declined'))
    or (old.status='assigned' and new.status in ('accepted','declined'))
    or (old.status='reassignment_needed' and new.status in ('assigned','declined'))) then
    raise exception 'Invalid request status transition' using errcode='22023';
   end if;
   if new.status='assigned' and not exists(select 1 from public.profiles p where p.id=new.assigned_to and p.role='technician' and p.active) then
    raise exception 'Choose an active technician before assigning this request' using errcode='22023';
   end if;
  else
   if old.assigned_to is distinct from auth.uid() then
    raise exception 'Technicians may only update their assigned request' using errcode='42501';
   end if;
   if old.status='assigned' and new.status='reassignment_needed' and new.assigned_to is null then
    null;
   else
    if new.assigned_to is distinct from old.assigned_to then
     raise exception 'Technicians may only update their assigned request' using errcode='42501';
    end if;
    next_status:=case old.status
     when 'assigned' then 'confirmed'
     when 'confirmed' then 'on_the_way'
     when 'on_the_way' then 'on_site'
     when 'on_site' then 'working'
     when 'working' then 'done'
     else null end;
    if new.status is distinct from next_status then raise exception 'Invalid request status transition' using errcode='22023'; end if;
   end if;
  end if;
 elsif not private.is_admin() then
  raise exception 'Technicians must advance the request status' using errcode='42501';
 end if;
 if old.status='new' and new.status='accepted' then new.accepted_at:=now(); end if;
 return new;
end; $f$;
revoke all on function public.enforce_enquiry_transition() from public,anon,authenticated;

create or replace function public.lookup_enquiry(p_code text)
returns jsonb language sql stable security definer set search_path = ''
as $f$
 select case when e.id is null then null else jsonb_build_object(
  'code',e.code,
  'status',case when e.status='reassignment_needed' then 'accepted' else e.status end,
  'service',e.service,
  'is_emergency',e.is_emergency,
  'created_at',e.created_at,
  'technician_name',case when e.status in ('assigned','confirmed','on_the_way','on_site','working')
    then nullif(btrim(p.full_name),'') else null end,
  'technician_phone',case when e.status in ('assigned','confirmed','on_the_way','on_site','working')
    and p.phone ~ '^[+0-9() .-]{7,30}$' then btrim(p.phone) else null end,
  'updates',coalesce((
    select jsonb_agg(jsonb_build_object('status',u.status,'message',u.message,'created_at',u.created_at) order by u.created_at)
    from public.job_updates u
    where u.enquiry_id=e.id
      and u.status <> 'reassignment_needed'
      and not (
        u.status = 'assigned'
        and u.created_at <= coalesce(
          (select max(r.created_at) from public.job_updates r where r.enquiry_id=e.id and r.status='reassignment_needed'),
          '-infinity'::timestamptz
        )
      )
  ),'[]'::jsonb)
 ) end
 from (select upper(btrim(coalesce(p_code,''))) code) c
 left join public.enquiries e on e.code=c.code and c.code ~ '^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$'
 left join public.profiles p on p.id=e.assigned_to and p.active and p.role='technician';
$f$;
revoke all on function public.lookup_enquiry(text) from public,anon,authenticated;
grant execute on function public.lookup_enquiry(text) to service_role;

notify pgrst, 'reload schema';
