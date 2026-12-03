# Supabase setup for HandyFix

The initial schema is in `migrations/20261130000000_initial_schema.sql`. It creates the three tables, row-level security policies, staff status permissions, and the public `submit_enquiry` and `lookup_enquiry` functions.

The additive migration `migrations/20261201000000_add_technician_address.sql` adds an address field to technician profiles for the admin's Add Technician form. Apply it to the existing project before using the updated form.

The additive migration `migrations/20261202000000_add_request_deletion_updates.sql` adds a deleted request status and records the acceptance or deletion message in the customer's tracking timeline. Apply it before using Delete request in the admin dashboard. Requests are retained with a deleted status so their tracking code can show the final message; they are excluded from the admin request list.

The additive migration `migrations/20261203000000_technician_accept_decline.sql` lets technicians accept an assigned job or decline it. A decline returns the request to the admin's Assigned Requests section for reassignment, without losing customer details or history. Acceptance and reassignment messages are added to the customer's tracking timeline. Apply it before using the technician accept/decline actions.

The additive migration `migrations/20261204000000_customer_sms_consent.sql` stores an optional SMS opt-in on new requests and updates the public request submission function. Customers who do not opt in continue to receive tracking-page updates only; existing requests default to no SMS consent.

The additive migration `migrations/20261205000000_request_job_description.sql` stores the required job description with each request and updates the public request submission function. Apply it before submitting requests with the new description field.

The additive migration `migrations/20261209000000_technician_delete_done_job.sql` allows technicians to delete their own completed (`done`) job records and cascading timeline updates.

The additive migration `migrations/20261211000000_admin_delete_declined_job.sql` allows active administrators to delete job records declined by a technician (`reassignment_needed`) and their cascading timeline updates.

The additive migration `migrations/20261212000000_technician_on_site_phase.sql` adds the `on_site` ("Technician is on site") status phase between `on_the_way` and `working` across status checks, RLS, transition guards, timeline updates, and tracking lookups.

The additive migration `migrations/20261219000000_admin_payment_confirmation.sql` inserts an admin-confirmed payment phase after `on_site`. Technicians cannot move a request to `working` until an administrator confirms payment; the confirmation is recorded in the customer timeline and status checks.

The additive migration `migrations/20261213000000_hide_technician_decline_from_customer.sql` keeps technician declines (`reassignment_needed`) hidden from the customer's tracking page while allowing administrators to decline requests (which notifies the customer).

The additive migrations `migrations/20261206000000_customer_technician_contact.sql` and `migrations/20261210000000_tracking_technician_contact.sql` store technician phone numbers and expose the assigned technician's name and phone number on the customer's tracking page while the job is assigned or in progress.

Customer SMS is sent through Termii's transactional DND route. Set `TERMII_API_BASE_URL`, `TERMII_API_KEY`, and `TERMII_SENDER_ID` as server-only variables in local `.env.local` and the hosting environment. Use the exact account-specific base URL shown in the Termii dashboard and a registered 3–11 character sender ID. Termii requires DND transactional route activation for an account; request activation from Termii support before expecting delivery. SMS service updates are sent only for requests with recorded consent.

## Before applying

The project is intended to reuse the existing Supabase project `HandyFix` (`npcezxyyhgbycdekioix`). Its existing database objects have not been inspected from this workspace. **Review the target project's table list and migration history first.** The migration uses `create table if not exists`; if any of these tables already exist with different columns or policies, reconcile them before running it. Do not run this against another project by mistake.

Apply the migration from the Supabase SQL Editor or with the Supabase CLI after linking it to the confirmed project. Check that the SQL completes successfully and that `profiles`, `enquiries`, and `job_updates` all have RLS enabled. Public users receive no direct table access; they can only call the two limited functions.

## First admin

1. In Supabase Authentication, create the owner's user account. Do not put the password in the repository or send it here.
2. Copy that auth user's UUID from the dashboard.
3. In the SQL Editor, insert the matching profile, replacing the two placeholders:

   ```sql
   insert into public.profiles (id, full_name, role, skill)
   values ('AUTH_USER_UUID', 'Mr Godwin Aghedo', 'admin', 'both');
   ```

4. Turn off public email sign-ups in the Authentication settings. Staff accounts should only be created by the admin workflow after it is built.
5. Set the Auth site URL to the deployed Vercel URL when one exists; add the exact local and deployed redirect URLs needed for sign-in.

## Environment variables

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in local `.env.local` and Vercel. The service role key is not needed for public request submission and must remain server-only for later staff-account administration. Never commit real values.

Apply any new additive migration to the confirmed Supabase project before using the feature it enables. Applying earlier migrations does not apply later ones. The first admin and Auth settings must be configured separately.

## Security hardening

Apply `migrations/20261208000000_security_hardening.sql` before deploying the matching Next.js changes. It revokes anonymous access to request lookup and submission, and adds shared database-backed limits for sign-in, password recovery, request submission, password resets, and tracking lookups. Check that `api_rate_limits` has RLS enabled after applying it. Anonymous users submit and track requests through the Next.js server; only the server can call the database functions used for those operations.

Set `SUPABASE_SERVICE_ROLE_KEY` and the deployed HTTPS `SITE_URL` in the hosting environment. The service role key must remain server-only and must never use the `NEXT_PUBLIC_` prefix. The hosting platform also needs to provide a trusted client IP in `x-vercel-forwarded-for`, `x-real-ip`, or `x-forwarded-for` for the per-address rate limits to work as intended.
