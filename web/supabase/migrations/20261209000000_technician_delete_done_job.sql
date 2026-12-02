-- Allow technicians to delete their own completed (done) job records.
drop policy if exists enquiries_technician_delete_done on public.enquiries;
create policy enquiries_technician_delete_done on public.enquiries for delete to authenticated
using (
  (select private.can_access_enquiry(id))
  and assigned_to = (select auth.uid())
  and status = 'done'
);

grant delete on public.enquiries to authenticated;

notify pgrst, 'reload schema';
