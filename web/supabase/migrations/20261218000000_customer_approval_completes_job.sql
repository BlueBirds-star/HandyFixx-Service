-- A technician requests approval; customer approval completes the job directly.
create or replace function public.enforce_enquiry_transition()
returns trigger language plpgsql set search_path = ''
as $f$
declare
 next_status text;
begin
 if new.status is distinct from old.status then
  if auth.role() = 'service_role' then
   if not (old.status='approval_pending' and new.status in ('done','working')) then
    raise exception 'Invalid customer completion response' using errcode='22023';
   end if;
  elsif private.is_admin() then
   if not ((old.status='new' and new.status in ('accepted','declined','deleted'))
    or (old.status='accepted' and new.status in ('assigned','declined'))
    or (old.status='assigned' and new.status in ('accepted','declined'))
    or (old.status='reassignment_needed' and new.status in ('assigned','declined'))
    or (old.status in ('assigned','confirmed','on_the_way','on_site','working','approval_pending','completion_approved') and old.assigned_to is not null and new.status='reassignment_needed' and new.assigned_to is null)) then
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
     when 'working' then 'approval_pending'
     when 'completion_approved' then 'done'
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

create or replace function public.record_enquiry_status_update()
returns trigger language plpgsql security definer set search_path = ''
as $f$
declare status_message text;
begin
 if new.status is distinct from old.status then
  status_message:=case new.status
   when 'accepted' then 'Your request has been accepted by HandyFix.'
   when 'assigned' then 'A technician has been assigned to your request.'
   when 'confirmed' then 'The technician has accepted your request and will prepare for the visit.'
   when 'reassignment_needed' then case
    when old.assigned_to is not null and old.assigned_to = auth.uid() then 'Technician ' || coalesce((select p.full_name from public.profiles p where p.id = old.assigned_to), 'assigned technician') || ' declined this assignment. HandyFix is finding another technician for your request.'
    else 'The assigned technician is unavailable. HandyFix is finding another technician for your request.'
   end
   when 'on_the_way' then 'The technician is on the way.'
   when 'on_site' then 'The technician has arrived on site.'
   when 'approval_pending' then 'The technician marked the work complete and is waiting for your approval.'
   when 'completion_approved' then 'You approved the completed work. The technician will mark the job done.'
   when 'working' then case when old.status='approval_pending' then 'You requested more work before approving completion.' else 'Work on your request has started.' end
   when 'done' then case when old.status='approval_pending' then 'You approved the completed work. The job is now marked done.' else 'The work on your request is complete.' end
   when 'declined' then 'HandyFix is unable to take this request.'
   when 'deleted' then 'Your request is being deleted by HandyFix and will no longer be processed.'
   else 'Your request has been updated.' end;
  insert into public.job_updates(enquiry_id,author_id,status,message)
   values(new.id,auth.uid(),new.status,status_message);
 end if;
 return new;
end; $f$;
revoke all on function public.record_enquiry_status_update() from public,anon,authenticated;

notify pgrst, 'reload schema';
