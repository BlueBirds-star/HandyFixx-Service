-- Allow active administrators to delete declined (reassignment_needed) job records.
drop policy if exists enquiries_admin_delete_declined on public.enquiries;
create policy enquiries_admin_delete_declined on public.enquiries for delete to authenticated
using (
  (select private.is_admin())
  and status = 'reassignment_needed'
);

grant delete on public.enquiries to authenticated;

notify pgrst, 'reload schema';
