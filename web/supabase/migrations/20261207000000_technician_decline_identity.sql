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
   when 'working' then 'Work on your request has started.'
   when 'done' then 'The work on your request is complete.'
   when 'declined' then 'HandyFix is unable to take this request.'
   when 'deleted' then 'Your request is being deleted by HandyFix and will no longer be processed.'
   else 'Your request has been updated.' end;
  insert into public.job_updates(enquiry_id,author_id,status,message)
   values(new.id,auth.uid(),new.status,status_message);
 end if;
 return new;
end; $f$;
revoke all on function public.record_enquiry_status_update() from public,anon,authenticated;
