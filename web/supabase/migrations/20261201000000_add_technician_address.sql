-- Store the service or contact address supplied when an admin adds a technician.
alter table public.profiles
  add column if not exists address text not null default '';
