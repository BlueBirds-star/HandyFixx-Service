-- Allow admins to permanently delete jobs shown in Assigned Requests.
drop policy if exists enquiries_admin_delete_assigned on public.enquiries;
create policy enquiries_admin_delete_assigned on public.enquiries for delete to authenticated
using (
  (select private.is_admin())
  and status in ('accepted','assigned','confirmed','on_the_way','on_site','working','done','declined')
);

grant delete on public.enquiries to authenticated;

notify pgrst, 'reload schema';
