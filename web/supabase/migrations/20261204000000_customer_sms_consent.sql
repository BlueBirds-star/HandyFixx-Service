-- Store customer opt-in before transactional request updates are sent by SMS.
alter table public.enquiries
  add column if not exists sms_consent boolean not null default false;

create function public.submit_enquiry(
 p_full_name text,
 p_email text,
 p_address text,
 p_phone text,
 p_service text,
 p_is_emergency boolean,
 p_sms_consent boolean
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
  insert into public.enquiries(code,full_name,email,address,phone,service,is_emergency,sms_consent)
  values(v_code,v_name,v_email,v_address,v_phone,v_service,coalesce(p_is_emergency,false),coalesce(p_sms_consent,false))
  on conflict(code) do nothing returning id into v_id;
  exit when v_id is not null;
  if attempts>=10 then raise exception 'Could not create a request code; please try again'; end if;
 end loop;
 insert into public.job_updates(enquiry_id,status,message) values(v_id,'new','Your request has been received.');
 return v_code;
end; $f$;
revoke all on function public.submit_enquiry(text,text,text,text,text,boolean,boolean) from public,anon,authenticated;
grant execute on function public.submit_enquiry(text,text,text,text,text,boolean,boolean) to anon;
notify pgrst, 'reload schema';
