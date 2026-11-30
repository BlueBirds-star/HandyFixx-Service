-- HandyFix Phase 3 database foundation. Inspect existing objects before applying
-- this migration to the reused Supabase project.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  role text not null check (role in ('admin','technician')),
  skill text not null default 'both' check (skill in ('plumbing','electrical','both')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$'),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  address text not null check (char_length(btrim(address)) between 1 and 500),
  phone text not null check (char_length(phone) between 7 and 30),
  service text not null check (service in ('Plumbing','Electrical')),
  is_emergency boolean not null default false,
  status text not null default 'new' check (status in ('new','accepted','assigned','confirmed','on_the_way','working','done','declined')),
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);
create table if not exists public.job_updates (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  status text not null check (status in ('new','accepted','assigned','confirmed','on_the_way','working','done','declined')),
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists enquiries_priority_idx on public.enquiries(is_emergency desc,created_at desc);
create index if not exists enquiries_assigned_idx on public.enquiries(assigned_to,status);
create index if not exists job_updates_timeline_idx on public.job_updates(enquiry_id,created_at);

alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.job_updates enable row level security;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $f$ select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin' and p.active); $f$;
create or replace function private.can_access_enquiry(p_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $f$ select private.is_admin() or exists(
  select 1 from public.enquiries e join public.profiles p on p.id=auth.uid()
  where e.id=p_id and e.assigned_to=p.id and p.role='technician' and p.active
); $f$;
revoke all on function private.is_admin() from public,anon;
revoke all on function private.can_access_enquiry(uuid) from public,anon;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.can_access_enquiry(uuid) to authenticated;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
using(id=(select auth.uid()) or (select private.is_admin()));
drop policy if exists profiles_admin_write on public.profiles;
create policy profiles_admin_write on public.profiles for all to authenticated
using((select private.is_admin())) with check((select private.is_admin()));
drop policy if exists enquiries_staff_read on public.enquiries;
create policy enquiries_staff_read on public.enquiries for select to authenticated
using((select private.can_access_enquiry(id)));
drop policy if exists enquiries_staff_update on public.enquiries;
create policy enquiries_staff_update on public.enquiries for update to authenticated
using((select private.can_access_enquiry(id)))
with check((select private.is_admin()) or (assigned_to=(select auth.uid()) and status in ('confirmed','on_the_way','working','done')));
drop policy if exists job_updates_staff_read on public.job_updates;
create policy job_updates_staff_read on public.job_updates for select to authenticated
using((select private.can_access_enquiry(enquiry_id)));

revoke all on public.profiles,public.enquiries,public.job_updates from public,anon,authenticated;
grant select,insert,update,delete on public.profiles to authenticated;
grant select on public.enquiries to authenticated;
grant update(status,assigned_to) on public.enquiries to authenticated;
grant select on public.job_updates to authenticated;

create or replace function public.enforce_enquiry_transition()
returns trigger language plpgsql set search_path = ''
as $f$
declare
 next_status text;
begin
 if new.status is distinct from old.status then
  if private.is_admin() then
   if not ((old.status='new' and new.status in ('accepted','declined'))
    or (old.status='accepted' and new.status in ('assigned','declined'))
    or (old.status='assigned' and new.status in ('accepted','declined'))) then
    raise exception 'Invalid request status transition' using errcode='22023';
   end if;
   if new.status='assigned' and not exists(select 1 from public.profiles p where p.id=new.assigned_to and p.role='technician' and p.active) then
    raise exception 'Choose an active technician before assigning this request' using errcode='22023';
   end if;
  else
   if old.assigned_to is distinct from auth.uid() or new.assigned_to is distinct from old.assigned_to then
    raise exception 'Technicians may only update their assigned request' using errcode='42501';
   end if;
   next_status:=case old.status when 'assigned' then 'confirmed' when 'confirmed' then 'on_the_way' when 'on_the_way' then 'working' when 'working' then 'done' else null end;
   if new.status is distinct from next_status then raise exception 'Invalid request status transition' using errcode='22023'; end if;
  end if;
 elsif not private.is_admin() then
  raise exception 'Technicians must advance the request status' using errcode='42501';
 end if;
 if old.status='new' and new.status='accepted' then new.accepted_at:=now(); end if;
 return new;
end; $f$;
revoke all on function public.enforce_enquiry_transition() from public,anon,authenticated;
drop trigger if exists enquiries_transition_guard on public.enquiries;
create trigger enquiries_transition_guard before update on public.enquiries
for each row execute function public.enforce_enquiry_transition();

create or replace function public.record_enquiry_status_update()
returns trigger language plpgsql security definer set search_path = ''
as $f$
declare status_message text;
begin
 if new.status is distinct from old.status then
  status_message:=case new.status
   when 'accepted' then 'Your request has been accepted.'
   when 'assigned' then 'A technician has been assigned to your request.'
   when 'confirmed' then 'The technician has confirmed your job.'
   when 'on_the_way' then 'The technician is on the way.'
   when 'working' then 'Work on your request has started.'
   when 'done' then 'The work on your request is complete.'
   when 'declined' then 'HandyFix is unable to take this request.'
   else 'Your request has been updated.' end;
  insert into public.job_updates(enquiry_id,author_id,status,message)
   values(new.id,auth.uid(),new.status,status_message);
 end if;
 return new;
end; $f$;
revoke all on function public.record_enquiry_status_update() from public,anon,authenticated;
drop trigger if exists enquiries_status_timeline on public.enquiries;
create trigger enquiries_status_timeline after update on public.enquiries
for each row execute function public.record_enquiry_status_update();

create or replace function public.submit_enquiry(
 p_full_name text,p_email text,p_address text,p_phone text,p_service text,p_is_emergency boolean default false
) returns text language plpgsql security definer set search_path = ''
as $f$
declare
 alphabet constant text:='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
 v_code text; v_id uuid; attempts integer:=0;
 v_name text:=btrim(coalesce(p_full_name,'')); v_email text:=btrim(coalesce(p_email,''));
 v_address text:=btrim(coalesce(p_address,'')); v_phone text:=btrim(coalesce(p_phone,''));
 v_service text:=btrim(coalesce(p_service,''));
begin
 if char_length(v_name) not between 1 and 120
 or char_length(v_email) not between 3 and 254
 or v_email !~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 or char_length(v_address) not between 1 and 500
 or char_length(v_phone) not between 7 and 30
 or v_phone !~ '^[+0-9() .-]+$'
 or v_service not in ('Plumbing','Electrical')
 then raise exception 'Please check the request details and try again' using errcode='22023'; end if;
 loop
  attempts:=attempts+1;
  select 'HF-'||string_agg(substr(alphabet,floor(random()*char_length(alphabet))::integer+1,1),'' order by digit)
  into v_code from generate_series(1,7) as digits(digit);
  insert into public.enquiries(code,full_name,email,address,phone,service,is_emergency)
  values(v_code,v_name,v_email,v_address,v_phone,v_service,coalesce(p_is_emergency,false))
  on conflict(code) do nothing returning id into v_id;
  exit when v_id is not null;
  if attempts>=10 then raise exception 'Could not create a request code; please try again'; end if;
 end loop;
 insert into public.job_updates(enquiry_id,status,message) values(v_id,'new','Your request has been received.');
 return v_code;
end; $f$;
revoke all on function public.submit_enquiry(text,text,text,text,text,boolean) from public,authenticated;
grant execute on function public.submit_enquiry(text,text,text,text,text,boolean) to anon;

create or replace function public.lookup_enquiry(p_code text)
returns jsonb language sql stable security definer set search_path = ''
as $f$
 select case when e.id is null then null else jsonb_build_object(
  'code',e.code,'status',e.status,'service',e.service,'is_emergency',e.is_emergency,'created_at',e.created_at,
  'technician_first_name',nullif(split_part(p.full_name,' ',1),''),
  'updates',coalesce((select jsonb_agg(jsonb_build_object('status',u.status,'message',u.message,'created_at',u.created_at) order by u.created_at)
    from public.job_updates u where u.enquiry_id=e.id),'[]'::jsonb)
 ) end
 from (select upper(btrim(coalesce(p_code,''))) code) c
 left join public.enquiries e on e.code=c.code and c.code ~ '^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$'
 left join public.profiles p on p.id=e.assigned_to and p.active and p.role='technician';
$f$;
revoke all on function public.lookup_enquiry(text) from public,authenticated;
grant execute on function public.lookup_enquiry(text) to anon;
