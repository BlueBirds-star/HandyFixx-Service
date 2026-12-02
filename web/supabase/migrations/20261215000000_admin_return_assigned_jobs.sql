-- Let admins return an active assigned job to Client Requests for reassignment.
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
    or (old.status='reassignment_needed' and new.status in ('assigned','declined'))
    or (old.status in ('assigned','confirmed','on_the_way','on_site','working') and old.assigned_to is not null and new.status='reassignment_needed' and new.assigned_to is null)) then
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

notify pgrst, 'reload schema';
