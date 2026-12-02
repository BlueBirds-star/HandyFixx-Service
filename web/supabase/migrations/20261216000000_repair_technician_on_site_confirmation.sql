-- Ensure the database accepts the technician's on-site confirmation phase.
alter table public.enquiries drop constraint if exists enquiries_status_check;
alter table public.enquiries
  add constraint enquiries_status_check
  check (status in ('new','accepted','assigned','confirmed','reassignment_needed','on_the_way','on_site','working','done','declined','deleted'));

alter table public.job_updates drop constraint if exists job_updates_status_check;
alter table public.job_updates
  add constraint job_updates_status_check
  check (status in ('new','accepted','assigned','confirmed','reassignment_needed','on_the_way','on_site','working','done','declined','deleted'));

drop policy if exists enquiries_staff_update on public.enquiries;
create policy enquiries_staff_update on public.enquiries for update to authenticated
using ((select private.can_access_enquiry(id)))
with check (
  (select private.is_admin())
  or (assigned_to = (select auth.uid()) and status in ('confirmed','on_the_way','on_site','working','done'))
  or (assigned_to is null and status = 'reassignment_needed')
);
grant update(status,assigned_to) on public.enquiries to authenticated;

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
